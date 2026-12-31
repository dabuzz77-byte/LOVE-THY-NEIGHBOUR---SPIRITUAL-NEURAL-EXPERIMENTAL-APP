"""Native plain-language requests with explicit facts, requirements and outputs."""

import re
import uuid
from decimal import Decimal


_NOTICE = re.compile(
    r"^(?:(?:can|could|would) you |please )?(?:draft|write|compose) (?:a |an )?"
    r"(?:(?:kind|friendly|short|brief|polite|two-sentence)[, ]+)*"
    r"(?:note|message|notice|email|announcement) (?:telling|to) (.+?) "
    r"(?:that |to say )?((?:we(?:'re| are| will| have) |the |our |please |pickup ).+?)[?.!]*$",
    re.I,
)
_CHOICE = re.compile(r"\b(?:pick|choose|decide) between (.+?)\s+and\s+(.+?)(?=[.!?]|$)", re.I)
_FOLLOWUP = re.compile(r"^(?:(?:so|then|given that),? )?what (?:would|should) (?:you|i|we) (?:do|choose|recommend)[?!.]*$", re.I)
_REQUIRED = re.compile(r"\b(?:must|mandatory|required|non[- ]negotiable|essential|firm|need to|has to|have to)\b", re.I)
_CAUSE = re.compile(
    r"^(.{8,250}?) (?:since|after) (.{3,180}?)\.\s+(.{6,230}?)\.\s+"
    r"((?:(?:how|what)\b).{8,240}?[?])$", re.I,
)


def reply(answer, state, frame, status="complete"):
    frame = {**frame, "id": frame.get("id") or uuid.uuid4().hex[:12]}
    topics = [topic for topic in state.get("ordinary_topics", []) if topic["id"] != frame["id"]]
    state["ordinary_topics"] = [*topics, frame][-8:]
    state["ordinary_request"] = frame
    return {"answer": answer, "status": status, "request_frame": frame, "model_calls": 0}


def draft_answer(state, frame):
    answer = frame["facts"][0].rstrip(".!?") + "."
    if "one sentence" not in frame["constraints"]:
        answer += " Thanks for making the adjustment!"
    return reply(answer, state, frame)


def checklist_answer(state, frame):
    lines = [frame["topic"], *[f"- [ ] {item}" for item in frame["facts"]]]
    if frame["constraints"]:
        lines.append("Requirements to check: " + "; ".join(frame["constraints"]))
    return reply("\n".join(lines), state, frame)


def causal_answer(state, frame, first_step=False):
    _, first, second = frame["facts"][:3]
    answer = (f"Compare the two candidate explanations separately: {first} and {second[0].lower() + second[1:]}. "
              "Look for comparable groups or periods where one change happened without the other, and compare "
              "the outcome before and after in those groups. If both changes always occurred together and "
              "you have no comparison group, the timing alone cannot tell you which mattered more.")
    if first_step:
        answer = ("Start by making a timeline: record the outcome for each available period and mark "
                  f"when these two changes began: {first}; {second}. Look for a period when exactly one "
                  "change was in effect. If there is none, the aggregate data can show the combined "
                  "change but cannot separate the two effects. If you can run a small trial, change "
                  "only one factor for a comparable period and keep the other fixed. Record the result "
                  "as evidence about that trial rather than proof of which factor originally mattered more.")
    if frame["constraints"]:
        answer += " Keep these constraints when choosing a comparison: " + "; ".join(frame["constraints"])
    if len(frame["facts"]) > 3:
        answer += " Evidence you already have: " + "; ".join(frame["facts"][3:])
    return reply(answer, state, frame)


_ACCESS_REQUIREMENT = re.compile(r"\b(?:wheelchair|step[- ]free|accessib\w*)\b", re.I)
_BUDGET_REQUIREMENT = re.compile(r"\b(?:budget|cap|cost|spending)\b", re.I)


def observed_feasibility(frame, observations):
    """Resolve the narrow access/budget decision only when each rejection is supported."""
    constraints = " ".join(frame["constraints"])
    if not (_ACCESS_REQUIREMENT.search(constraints) and _BUDGET_REQUIREMENT.search(constraints)):
        return None
    facts = re.split(r"(?<=[.!?])\s+|;\s*", " ".join(observations))
    limit = next((m for fact in facts if (m := re.search(
        r"\b(?:budget|cap|limit) is (\d+(?:\.\d{1,2})?) (pounds|dollars|euros)\b", fact, re.I))), None)
    failures = {}
    for option in frame["options"]:
        evidence = []
        for fact in facts:
            # Accept a short option name only when it identifies exactly one choice.
            for marker in re.finditer(r"\b(?:has|costs|charges|is)\b", fact, re.I):
                subject = set(re.findall(r"\w+", fact[:marker.start()].casefold())) - {"a","an","the"}
                candidates = [choice for choice in frame["options"]
                              if subject and subject <= set(re.findall(r"\w+", choice.casefold()))]
                if candidates == [option]:
                    evidence.append(fact[marker.start():])
                break
        statements = " ".join([option, *evidence])
        access = bool(re.search(r"\b(?:step[- ]free|wheelchair accessible|wheelchair access)\b", statements, re.I))
        stairs = re.search(r"\b(?:has stairs|upstairs|stairs only|no step[- ]free access|no wheelchair access)\b", statements, re.I)
        if stairs and not access or re.search(r"\bno (?:step[- ]free|wheelchair) access\b", statements, re.I):
            failures[option] = "the stated access requirement"
        price = re.search(r"\b(?:costs|charges) (\d+(?:\.\d{1,2})?) (pounds|dollars|euros)\b", statements, re.I)
        if limit and price and price[2].casefold() == limit[2].casefold() and Decimal(price[1]) > Decimal(limit[1]):
            failures[option] = f"the {limit[1]} {limit[2]} limit ({price[1]} {price[2]})"
    if len(failures) == len(frame["options"]):
        reasons = "; ".join(f"{name} fails {reason}" for name, reason in failures.items())
        return f"Neither option meets both requirements: {reasons}. Look for another venue that meets the access requirement and stays within budget."
    return None


def decision_answer(state, frame):
    requirements = " ".join(frame["constraints"]).casefold()
    observations = frame["facts"][len(frame["options"]):]
    choices = frame["options"]
    ruled_out = observed_feasibility(frame, observations)
    if ruled_out:
        return reply(ruled_out, state, frame)
    if re.search(r"wheelchair|step[- ]free|accessib", requirements):
        accessible = [option for option in choices if re.search(r"\baccessible\b|step[- ]free|wheelchair access", option, re.I)
                      and not re.search(r"\b(?:not\s+accessible|inaccessible)\b|\bno (?:wheelchair|step[- ]free) access", option, re.I)]
        stairs_only = [option for option in choices if option not in accessible and re.search(r"\bstairs\b|steps only", option, re.I)]
        if len(accessible) == len(stairs_only) == 1:
            answer = f"Check the price of {accessible[0]} against your budget first. It is the only option you described as accessible."
            if re.search(r"budget|spend|cost", requirements):
                answer += " If it exceeds the firm budget, look for a third option that meets both requirements."
            comparison = re.fullmatch(
                r"(.+?) costs (\d{1,9}(?:\.\d{1,2})?) (pounds|dollars|euros) and (?:our|the) (?:budget|limit) is (\d{1,9}(?:\.\d{1,2})?) \3[.!]?",
                observations[-1], re.I,
            ) if observations else None
            if comparison:
                option_words = set(re.findall(r"\w+", accessible[0].casefold()))
                named = set(re.findall(r"\w+", comparison[1].casefold())) - {"the", "a", "an"}
                if named and named <= option_words:
                    cost, limit = Decimal(comparison[2]), Decimal(comparison[4])
                    if cost <= limit:
                        option=accessible[0]
                        if "wheelchair" in requirements and "step-free" in option.casefold() and "wheelchair" not in option.casefold():
                            answer = (f"Choose {option} if the venue confirms it is wheelchair-accessible. "
                                      f"It costs {cost} {comparison[3]}, within the {limit} {comparison[3]} limit. "
                                      "Check door widths and access to the facilities before booking.")
                        else:
                            answer = f"Choose {option}. It meets the stated access requirement and costs {cost} {comparison[3]}, within the {limit} {comparison[3]} limit."
                    else:
                        answer = f"Look for a third option. {accessible[0].capitalize()} meets the access requirement but exceeds the stated limit."
            if observations:
                answer += " You also supplied: " + "; ".join(observations)
            return reply(answer, state, frame)
    return reply(
        "You’re deciding between " + " and ".join(choices) + ". "
        + ("Your requirements are " + "; ".join(frame["constraints"]) + ". " if frame["constraints"] else "")
        + ("You also supplied: " + "; ".join(observations) + " " if observations else "")
        + "Which requirements would rule an option out, and which can you trade off?",
        state, frame, "needs-input",
    )


def draft_apology(text, state):
    if len(text)>1000 or re.search(r"\b(?:no contact|no-contact|asked me not to contact|do not contact)\b", text, re.I):
        return None
    if not re.search(r"\b(?:write|draft|compose)\b[^.!?]{0,90}\bapology\b", text, re.I):
        return None
    correction = re.search(r"\b(?:the correct|the new|the updated) ([a-z][a-z -]{0,32}?) is ([^.!?\n]+)", text, re.I)
    if not correction:
        return None
    subject, value = correction.groups()
    frame={"kind":"apology","facts":[subject,value],"constraints":["two sentences"],"topic":"Apology about "+subject}
    return apology_answer(state, frame)


def apology_answer(state, frame):
    subject,value=frame["facts"]
    return reply(f"We’re sorry we gave you the wrong {subject}. The correct {subject} is {value}.", state, frame)


def respond(text, state):
    apology = draft_apology(text, state)
    if apology is not None:
        return apology
    if len(text) > 1000:
        return None
    text = text.strip()
    builders = {"draft": draft_answer, "checklist": checklist_answer,
                "causal": causal_answer, "decision": decision_answer, "apology": apology_answer}
    named = re.fullmatch(r"(?:back to|(?:go back|return) to|resume) (?:the )?(.+?)(?: topic| discussion)?[?.!]?", text, re.I)
    if named:
        words = set(re.findall(r"\w+", named[1].casefold()))
        matches = [frame for frame in state.get("ordinary_topics", [])
                   if words and words <= set(re.findall(r"\w+", frame.get("topic", "").casefold()))]
        if len(matches) == 1:
            frame = matches[0]
            return builders[frame["kind"]](state, frame)
        if matches:
            return {"answer": "Which topic did you mean? " + "; ".join(frame["topic"] for frame in matches),
                    "status": "needs-input", "model_calls": 0}
    checklist = re.fullmatch(r"(?:(?:can|could) you |please )?(?:make|draft|write|build) (?:me )?a checklist for (.+?)(?:\s*:\s*|\.\s+(?:we|i) need to\s+)(.+)", text, re.I|re.S)
    if checklist:
        items = [item.strip() for item in re.split(r";|\n|\s+(?:and\s+)?then\s+", checklist[2].rstrip(".!?"), flags=re.I) if item.strip()]
        if 1 <= len(items) <= 16:
            return checklist_answer(state, {"kind": "checklist", "topic": checklist[1].strip(),
                                            "facts": items, "constraints": []})
    notice = _NOTICE.fullmatch(text)
    if notice:
        audience, content = (part.strip() for part in notice.groups())
        content = content[0].upper() + content[1:].rstrip(".!?")
        frame = {"kind": "draft", "facts": [content], "constraints": ["two sentences"],
                 "audience": audience, "topic": f"Notice to {audience}: {content}"}
        return draft_answer(state, frame)

    causal = _CAUSE.fullmatch(text.strip())
    if causal and re.search(r"\b(?:which|tell|distinguish|separate|test)\b", causal[4], re.I):
        outcome, first, second, question = causal.groups()
        frame = {"kind": "causal", "facts": [outcome, first, second], "constraints": [],
                 "question": question, "topic": outcome}
        return causal_answer(state, frame)

    choice = _CHOICE.search(text)
    if choice:
        options = [part.strip() for part in choice.groups()]
        frame = {"kind": "decision", "facts": list(options), "constraints": [], "options": options, "topic": " or ".join(options)}
        return decision_answer(state, frame)

    frame = state.get("ordinary_request")
    if frame:
        build = builders.get(frame.get("kind"))
        if build is None:
            return None
        if frame["kind"] == "causal" and re.fullmatch(
                r"(?:(?:so|then),? )?what (?:should|could|can) (?:we|i) (?:try|do|check) first[?.!]?", text, re.I):
            return causal_answer(state, frame, first_step=True)
        if frame["kind"] == "draft":
            change = re.fullmatch(r"(?:please )?change (.+?) to (.+?)[.!]?", text, re.I)
            if change:
                old, new = change.groups()
                sentence_limit = re.search(r"(?:,|;|\band\b)\s*(?:and\s+)?(?:make (?:it|the notice) |use )one sentence\b", new, re.I)
                instruction = re.search(r"(?:,|;|\band\b)\s*(?:and\s+)?(?:keep|preserve|make|use)\s+", new, re.I)
                if instruction:
                    new = new[:instruction.start()].strip()
                constraints = ["one sentence"] if sentence_limit else frame["constraints"]
                content = frame["facts"][0]
                matches = list(re.finditer(r"(?<!\w)" + re.escape(old) + r"(?!\w)", content, re.I))
                if len(matches) != 1:
                    return reply("Which exact phrase in the draft should I replace? It needs to identify one occurrence.",
                                 state, frame, "needs-input")
                match = matches[0]
                revised = content[:match.start()] + new + content[match.end():]
                return build(state, {**frame, "facts": [revised], "constraints": constraints})
        if _FOLLOWUP.fullmatch(text) and frame["kind"] == "decision":
            return build(state, frame)
        if frame["kind"] == "draft" and re.fullmatch(r"(?:please )?(?:make it|use) one sentence[.!]?", text, re.I):
            return build(state, {**frame, "constraints": ["one sentence"]})
        update = re.fullmatch(r"(facts?|constraints?):\s*(.+)", text.strip(), re.I)
        if update:
            kind, value = update.groups()
            field = "facts" if kind.casefold().startswith("fact") else "constraints"
            if frame["kind"] == "draft" and field == "facts":
                return build(state, {**frame, "facts": [value.strip()]})
            items = list(dict.fromkeys([*frame[field], value.strip()]))
            if len(items) > 16:
                raise ValueError("Use up to 16 items per decision field")
            return build(state, {**frame, field: items})
        if (frame["kind"] == "decision" and not text.endswith("?") and _REQUIRED.search(text)
                and re.search(r"\b(?:wheelchair|step-free|accessible|access|budget|spend|cost|price)\b", text, re.I)):
            constraints = list(dict.fromkeys([*frame["constraints"], text.strip()]))
            if len(constraints) > 16:
                raise ValueError("Use up to 16 decision requirements")
            return decision_answer(state, {**frame, "constraints": constraints})
    return None
