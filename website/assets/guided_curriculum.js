export const CURRICULUM_REVISION='flight-of-dragons-truth-mercy the-path-beneath-the-cross';
const e=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const stage=(id,title,why,goal,practice,question,routes)=>({id,title,why,goal,practice,question,routes:routes.split(' ').filter(Boolean)});
export const curriculumStages=[
 stage("ground","Begin with friendship, dignity and care","Start with the author’s purpose and the worth of every life before introducing difficult experiences or power.","Explain the shared ethical foundation.","Choose one small act of care.","Whose needs can I meet today?","beginnerpath glossary friendteacher authormace authors-journey swanlove souls woodencup userintent care faithlistening"),
 stage("self","Belonging, the mustard seed and growth","Build belonging and hope before exploring challenge.","Connect the Flower Monkey, shared experience and growing faith.","Write an intention and one action expressing it.","How does growth affect how I treat another being?","flowermonkey flowerheart onemany sharedbeing mustardseed ladderfaith potentiallesson sphere-of-potential-centre-field-return the-rose-the-ripple-and-the-stars celestialladder thekey faithemanation empowerher be-an-original landbeforetime loveforducky beliefkarma faithpractice wattsunity emergentmoment waywardangel"),
 stage("discern","Protective fear, wise bravery and temptation","Learn to recognise protective warnings before working with intense themes.","Distinguish coercion from care and courage from unnecessary risk.","Compare protective wisdom with a bargain that compromises conscience.","What needs protection, and what response helps?","achilles protectivefear hydrafear holdcentre stonesbread unboughtconscience djinnlesson willgoodness worksofwill sinlesson shamecleansing shame-monkey-demiurge-seal"),
 stage("texts","Read the traditions and their stories","Read source traditions before making comparisons.","Identify source teaching, interpretation and personal testimony.","Read two linked sources and note convergence and difference.","Whose voice am I reading?","originals fourvoices theology gnosisempire christbuddha temptation-jesus-buddha polytheism goldenbridge zhuan tibetstudy wattsstudy nde almostanangel"),
 stage("practice","Attention, teaching and contemplative practice","Apply the groundwork through attentive practice and the responsibility of a teacher.","Connect inward learning with outward kindness.","Choose a comfortable reflective exercise and a helpful action.","What does this cultivate in daily life?","mysticforest frithinner frithprologue aughralesson faithalchemy discipline ritualbokken kingdomcircle darkirony intentchannel iching shepherdtools focusstudy academy"),
 stage("field","Matter, connection and the language of the field","Study the diagrams before combining their physical and spiritual interpretations.","Describe the mechanisms pictured and the author’s spiritual vocabulary.","Compare the phone, water and matter diagrams.","What is measured, modelled or narrated here?","matterspirit matterantimatter decagram-descent-and-ascent healing-the-witch-self chnofaith breathcycle lucyemergence ambientstudy phonefield sphereintent livingcircuit fluxgrid"),
 stage("life","Kinship, the Internal Ark and the vulnerable","Extend regard from oneself to other beings and their needs.","Explain why vulnerability calls for protection.","Learn one species’ needs and identify an appropriate act of care.","How can love improve a being’s circumstances?","animalkinship the-kind-ent smallestlife robinscourt elephantfriend petswildkin dogswolfwatch cathistory ordinarysanctuary ark internalark breadcycle rhinoonemoment dinosaurfaith primality"),
 stage("renewal","The garden, release and forgiveness","Return to renewal after studying suffering and need.","Relate the garden, compassion and forgiveness without requiring pain as proof of growth.","Reflect on forgiveness and one constructive repair.","What can I release, and what responsibility remains?","edentrial serpentlesson toruslesson mothrelease springrelease oceanmercy mindtree"),
 stage("testimony","The trial of the mustard seed: testimony and response","Explore difficult personal accounts after establishing discernment, compassion and sources.","Hear testimony respectfully and choose peaceful, accountable responses.","Compare a supportive response with ridicule or coercion.","How do I preserve dignity while considering consequences?","inwardappearance wolfmanfaith randiseed mustardtrial faithworkshop spiritualarc painfeeder gloomdiscernment demiurgerelease painandendurance samaelaccount samael-the-blind-god monad-first-light gnostic-texts what-is-in-a-name already-joined little-hungry-people truth-in-other-names demiurgeroot faithtransmutation momentarypotential lossgainladder icarussun painisgain mountainfaith whereheavenbegins psychiatryrights freudjung nigredonight"),
 stage("peace","Devotion, disagreement and responsibility","Approach religious critique after learning empathy and context.","Discuss conscience, persecution and mercy without assigning collective guilt.","Consider action, inaction, alternatives and repair in a hypothetical conflict.","How can firm conviction protect life and freedom of conscience?","firmdialogue prayersislam peacebeyondwords truthwithoutconquest causal problemsislam lovewithconscience brahmacharya khaybarzaynab shamegenie inheritedandchosen inheritedconscience gravityofsin harmreturns moteocean atlasweight angerforlove johncoffey mazeminotaur fishingstone soldierdeath notebookcentre notebookfaith peacehealsnotebook humanfieldguidance middlewaymercy doubtdiscernment notebook-faith-and-the-bargain divine-bushido-notebook zhen-shan-ren-the-lion can-will-am-is truth-through-the-frames flux-stream-notebook twelve-notebook-teachings faith-dignity-lowly-work true-cost-of-faith demiurge-the-sadist samaels-infinite-evil samael-the-poison-of-god samael-shadow-of-deficiency yaldabaoth-matter-prison saklas-inward-sight lamb-kingdom-within adam-eve-before-the-seed-fell the-way-of-life-clear-sight flight-of-dragons-truth-mercy love-for-the-apostate god-with-those-who-suffer authors-stance-on-jews authors-local-setup faith-pistol the-moses-branch belief-activates-truth gods-judgment-the-eclipse plaincupwater watervesselpractice teslarodpractice fieldoffaith humanlighthouse wisdomofthesimple pine-cone light-and-shadow-jedi-prayer quartz-cave atlas-the-titan lords-prayer-shaman one-god-shark-butterfly octopus-and-kraken the-sinner-knows-not roadrunnerfaith kaabacurtain smallincursion from-lust-to-purity high-faith-works falunaboveclouds cavepurification pharaohs-chamber dark-crystal-shard monster-maker-dragons crescentcrossatlas children-at-the-door jesus-our-jewish-brother king-of-kings inner-is-outer-flying peak-pastoral-humour one-of-us understanding-jesus-round-here faithbyitsfruits creationbearsthewound truthwithoutcruelty correctionreturns roomtothrive hearingsuffering dyingwish paradiselove urgentprotection"),
 stage("chaoslesson","Chaos, steadfastness and the wider world","Integrate challenging imagery with protective wisdom before social and technical applications.","Relate order and chaos to constructive conduct.","Revisit an earlier concern and describe what understanding has changed.","Can I remain compassionate while opposing harm?","chaoswill runinplace"),
 stage('design','Tesla, Fuller and Fresco: useful provision','Follow spiritual values with material questions: energy, design, shelter, resources and access. Study each thinker before combining their proposals.','Compare electrical invention, whole-system design and resource-based provision; recognise their distinct histories and proposals.','Use one shared scenario in all three transition models. Vary one input at a time and record how the result changes.','Which needs are met, what resources and maintenance are required, and what would real implementation need?','teslastudy fullerstudy frescostudy zeitgeiststudy economymesh scenario karmic_welfare unified'),
 stage('systems','From world stories to responsible action','Move from economic models to information, infrastructure and real responsibilities. A story can inspire a question; a consequential decision also needs context and accountable action.','Distinguish a simulated world map, service infrastructure, an actual connected user and a response to a specific urgent need.','Trace one hypothetical service from a need to a provider and an outcome. Identify the responsible operator and relevant permission at each step.','What is actually connected, what is proposed, and how would an error be repaired?','matrixstudy meshmonitor urgentprotection devices'),
 stage('bits','Understand the computational foundations','Study representations and model behaviour before interpreting complex activity displays. Start with a value, then follow the data through the pipeline.','Explain binary and ternary encodings, model inputs and outputs, feedback, stochasticity and the limits of an individual result.','Send a small known input through translation and the pipeline. Inspect the result; change one variable; compare. Then explore the flux and particle views.','Which displayed values are exact state, which are simulated, and which are a model’s interpretation?','translation signals pipeline classifier field fluxgrid logiccube particleflux flux suite core dualrail profiles alignment platform_alignment virtue_text sovereign reference'),
 stage('integration','Explore the complete engine and graphics collection','Now inspect the integrated collection with enough background to understand both the visuals and the computation behind them.','Locate the 45 original sections and Java graphics; trace a result into the shared runtime and examine coverage.','Choose one original engine and one Java entry. Operate their available controls and record an input, result and any remaining connection requirement.','Can I follow the result back to the source and tell what was executed?','components sourceatlas graphicinterpretations graphics runinplace workvisual migration receipts'),
 stage('connections','Models, accounts and inference routes','Connect services after understanding what data they receive and what their outputs mean. Configuration, actual status and visible results belong together.','Explain provider configuration, local learning, source intake and explicit inference destinations.','Inspect connection status without adding secrets to notes. Trace a permitted input to processing and an actual result or a clearly identified unconfigured destination.','What leaves this device, where does it go, and what can I verify about the response?','chat modelintersect googleworkspace activity geminimonitor palantirmonitor gemmawork automaticflow inference localbridge network beacon settings'),
 stage('laterlife','Later lessons: life, chaos, courage and redemption','Return to the living world after the foundations of care and the practical studies. These advanced lessons hold prey and predator together, then examine order within chaos, the Greek Chaos/Cosmos study and fear-monster imagery.','Explain the author’s spiritual chain of deficiency and need, and distinguish it from ecological food-web mechanisms.','Explore the habitat views and the Leviathan-and-lamb artwork. Read the Lamb of God sources. Then follow Light–0–Chaos, compare Greek order and proportion, and examine how a horror story portrays fear, courage and faith.','How can I regard both prey and predator without excusing cruelty or ignoring their needs?','primality chaoswill'),
 stage('apply','Bring the learning into life','Return to the opening purpose with a concrete contribution. Completing pages matters less than understanding, reflection and a useful outcome.','Combine spiritual reflection, practical constraints and inspectable computation in a small project.','Choose a manageable project: habitat care, an accessible lesson, a community resource comparison, or a voluntary learning exchange. State the need, method, resources, expected benefit and review date.','What changed for someone? What did I learn? What should I revise before extending the project?','')
];
const prompts={
  "faith-pistol": ["Read the annotated photograph alongside the author’s testimony.", "Pray over one distant need and choose an act of care within reach."],
  "twelve-notebook-teachings": ["Follow the twelve notebook panels in order.", "Trace one choice, check one assumption and bring the result back to prayer and repair."],
  "healing-the-witch-self": ["Return to daily bread and pray through the whole practice.", "Name who bears the result and choose a concrete act of repair or service."],
  "decagram-descent-and-ascent": ["Read the decagram as a journey of faith through both polarities.", "Name one temptation to refuse and one act of mercy or repair to carry out."],
angerforlove:["Follow moral anger into protection, truth and accountability.","Identify one concrete protective action and how you would check whether it helped."],
atlasweight:["Compare Atlas bearing the heavens with the author’s understanding of divine greatness.","Ask what your understanding of God asks you to bear or protect."],
moteocean:["Study childlike humility and the consequences borne by each life.","Retell one encounter from the viewpoint of the being who carried the greatest cost."],
harmreturns:["Trace the harm from the person affected back to the decisions and justifications.","Choose a specific account and distinguish its evidence, the claimed justification and the spiritual reading."],
empowerher:["A viewing study of Sia\u2019s Unstoppable, vulnerability, and the possibilities we learn to see in one another.", "Watch a moment twice and offer the performer a blessing for her freedom and growth."],
landbeforetime:["Find consolation after loss through Littlefoot and Rooter in The Land Before Time.","Recall something someone you miss taught you, and give that memory room."],
faithemanation:["Follow the seed of faith through resistance, opening and emanation.","Name an opening and choose one action that gives it direction."],
thekey:["Faith opens the heart to the kingdom of heaven within, a reflection on Madonna’s Frozen.", "Name one place your heart has closed and choose one small, wise act of love."],

cathistory:["Follow the history of cats and explore a simplified feline family tree.","Notice one behaviour in a cat you know and choose an act of care."],
dogswolfwatch:["Watch Animal Watch and look for what dogs and wolves share, and how they differ.","Observe one moment of canine body language and describe what happened."],
petswildkin:["Explore the bonds that begin with dogs and cats at home and extend to their wild kin.","Notice how your pet signals ease or uncertainty, then choose an act of care."],
elephantfriend:["A loving inward reflection, a mother and calf, piano among elephants, and the joy of a young elephant with familiar carers.", "Picture the elephant with affection, then choose one real act that supports elephant wellbeing."],

lovewithconscience:["You can love your family, friends and community while examining the claims of a religious authority.", "Write two sentences: “What I cherish about my people is…” and “What my conscience requires me to question is…”. Practise saying both without contempt."],
unboughtconscience:["What would an attractive reward cost if accepting it meant abandoning the people you hoped to help?", "List the benefit, the conditions and the people affected by a hypothetical offer. Rewrite it into terms you could accept with a clear conscience."],
robinscourt:["A small bird becomes the imagined centre of a moral inquiry: what does our conduct mean for the life before us?", "Observe one animal without disturbing it. Record its surroundings and one practical way those surroundings could be improved."],
inheritedandchosen:["What someone inherits, what they understand and what they knowingly choose are different questions.", "Take a fictional disagreement and map knowledge, freedom, conduct and response. Describe what further information would change your judgment."],
peacebeyondwords:["Let the peace we wish someone extend to the moment they disagree with us.", "Write a welcoming response to: “My beliefs have changed, and I am afraid of losing you.” Include affection, freedom and one concrete offer of support."],
hearingsuffering:["A person’s pain must remain visible when a cherished explanation or reputation is challenged.", "For a fictional account of harm, write a first response, a question for clarification, a way to check the claim and a practical act of repair."],

 gravityofsin:['Examine the author’s theological challenge alongside natural history, documented conflicts and the scenario model.','Compute the fictional example, identify the assumptions behind conditional infinity, and distinguish an actor’s responsibility from a victim’s religion.'],
 christbuddha:['Compare the author’s interfaith bridge with the source traditions and their distinct understandings of transformation.','Trace inward recognition → self-restraint → compassionate action. Explain a shared ethical aim and a doctrinal difference without erasing either.'],
 brahmacharya:['Study voluntary renunciation across traditions, then examine consent, power and the protection of childhood.','Compare a renunciant path with a loving householder path. Apply the same child-protection standard to a historical example and a present-day hypothetical case.'],
 khaybarzaynab:['Read the Khaybar reports with Zaynab’s perspective at the centre, then widen attention to every affected life.','Compare the two aorta passages and the differing reports of Zaynab’s fate. Separate source wording, historical inference and the author’s theological judgment.'],
 shamegenie:['Examine the author’s critique of authority that excuses suffering or silences conscience.','Identify a specific claim or action, who it affects, and what accountability or repair would require. Avoid assigning guilt by religious membership.'],
 authormace:['Read the author’s offering of friendship, love and justice for people of any religion or none.','Describe how offered strength can serve another person without becoming a demand for obedience.'],
 chnofaith:['Study the real element photographs and the biological roles of carbon, hydrogen, nitrogen and oxygen.','Choose one element, trace its role in life, and identify how the author’s faith reflection relates to that scientific description.'],
 breathcycle:['Follow the atmosphere, lungs, cells, exhaled carbon dioxide and the plant–atmosphere cycle.','Trace oxygen and carbon separately. Explain where photosynthesis and respiration enter the cycle.'],
 lucyemergence:['Compare cinematic emergence with the app’s cosmic-chain imagery and biological explanations.','Distinguish a film device, a scientific account and a spiritual interpretation.'],
 dyingwish:['Explore the author’s hearing of mourning, responsibility and redemption in the featured music.','Preserve the distinction between the author’s response to a work and the artist’s documented intention.'],
 randiseed:['Consider public scepticism, honest inquiry, deception and the dignity of a person giving testimony.','Design a fair question that examines a claim without humiliating its speaker.'],
 freudjung:['Compare the historical approaches, their limitations and the lesson’s discussion of treatment effects.','Identify the source for a historical or medical claim and distinguish a reported experience from comparative evidence.'],

 psychiatryrights:['Study the person’s voice, institutional history, survivor accounts, drug effects and spiritual dignity.','Compare the injury and repair pathways. Review the four-way assessment, CBD evidence and chosen supports without using the page to change medication.'],
 chaoswill:['Study Light–0–Chaos, the world sense map, Greek Chaos/Cosmos and Enemies That Are Your Friends.','Explore encounter → discernment → faith → expression. Compare a monster or horror story with the Lord’s Prayer orientation; explain protective wisdom and the author’s account of outward emanation.'],
 primality:['Explore the biosphere sphere, material pathways and the author’s account of deficiency, samsara and redemption.','Compare pursuit, ambush and escape; describe how love reaches the smallest prey and the predator.'],
 gnosisempire:['Study the chronology, treatment of Gnostic voices and the author’s critique of enforced conformity.','Compare a primary imperial source with an inward-knowledge text; distinguish historical evidence from the proposed interfaith bridge.'],
 polytheism:['Study many divine forms, Brahman and the author’s unity reading alongside the source notes.','Choose a source and apply the four-way assessment to conduct rather than condemning a religious label.'],
 onemany:['Explore the layered sphere, many centres of experience and the author’s account of one source.','Follow another being’s journey. Describe one way empathy can become an action that eases suffering.'],
 home:['Locate the shared workspace, section menu, results and learning controls.','Find where an input, a result and a saved checkpoint are shown.'],
 souls:['Study need-first access and dignity beyond price.','Compare a barrier that protects someone with one that needlessly excludes them.'],
 care:['Study the Bread of Life and regard for vulnerable beings.','Choose a need and describe a useful action that respects everyone affected.'],
 woodencup:['Explore humility and the contrast between appearance and true value.','Describe something modest whose usefulness or love exceeds its price.'],
 userintent:['Follow the Number 5 image of seeking input and choosing life.','Turn one broad intention into a clear question, action and reviewable outcome.'],
 ladderfaith:['Follow the opening flower and the author’s ladder of faith.','Describe how trust, practice and experience relate in your own learning.'],
 faithpractice:['Follow inner struggle, teaching, awakening and compassionate action.','Choose a compassionate response you can practise in an ordinary interaction.'],
 hydrafear:['Explore many sources of fear and the protective root beneath them.','Separate a useful warning, an uncertainty and a practical preparation.'],
 sinlesson:['Study temptation, refusal, redirection and cleansing imagery.','Identify a harmful pattern and a constructive alternative with a concrete first step.'],
 shamecleansing:['Study the distinction between encountering shame and using shame as a source of transformation.','Explore the distance control and explain how perspective supports a constructive response.'],
 originals:['Read the supplied lessons within the app.','Choose a passage, summarise it fairly, and preserve its wording separately from your response.'],
 fourvoices:['Study the four texts before reading their combined treatment.','Compare two passages on knowledge, inner change or conduct.'],
 theology:['Study the proposed Gnostic bridge and its source links.','Identify a shared principle and a difference that should remain visible.'],
 goldenbridge:['Explore Christian, Gnostic and interfaith imagery.','Explain how goodwill can connect people without requiring identical beliefs.'],
 zhuan:['Study character, practice and the available official reading sources.','Summarise one teaching with its context and one question for further reading.'],
 tibetstudy:['Study devotion, landscape, listening and the featured account.','Name one virtue expressed through an ordinary act rather than an abstract claim.'],
 wattsstudy:['Read the study notes and explore the official catalogue.','Choose a theme and record how it changes a familiar everyday question.'],
 nde:['Read hopeful first-person accounts across traditions.','Compare common themes while preserving what each person actually reports.'],
 faithalchemy:['Compare the contemplative and spirit-tech visual accounts.','Describe what the inward arrows, outward arrows and central figure express.'],
 discipline:['Study Bushido virtues, Bagua and the author’s prayer-led practice.','Connect one virtue with a specific non-harmful action and a reflective exercise.'],
 intentchannel:['Examine the supplied images and the author’s prayer-led intention.','Describe the parts of the diagram and the meaning assigned to each.'],
 focusstudy:['Follow attention, integration and refinement in the suit-and-reactor workshop.','Describe one feedback loop and what would count as an improvement in its output.'],
 matterspirit:['Study the original diagram and the illustrated way-of-life lessons.','Explain how the author relates matter, spirit, choice, light and dark.'],
 ambientstudy:['Follow centre, surrounding field, induction, displacement and resonance.','Compare two diagrams and state what each is intended to explain.'],
 phonefield:['Follow a phone’s send/receive path and the accompanying human-practice study.','Trace a message through its actual infrastructure, then explain the author’s parallel.'],
 sphereintent:['Rotate the Earth and explore centre and circumference.','Choose an overlay and explain how perspective changes what is visible.'],
 livingcircuit:['Explore receive/process/return, order, chaos, silicon and water.','Trace one full loop and name its input, transformation and returned output.'],
 ark:['Explore the combined biosphere and the major life-group spheres.','Compare movement patterns and habitats; choose one practical form of protection.'],
 zeitgeiststudy:['Study the film’s arguments and the financial-system review.','Separate a diagnosis, a proposed remedy and a claim that needs a supporting source.'],
 economymesh:['Explore production, disruption, defence and resource allocation in the scenario model.','Compare a disrupted supply chain with one intervention; inspect who gains and loses access.'],
 scenario:['Change access, comfort, transition and automation inputs.','Hold three inputs fixed, change the fourth, and explain the resulting difference.'],
 karmic_welfare:['Explore the welfare models and their stated inputs.','Name the objective being calculated and a human concern outside that calculation.'],
 unified:['Study the infrastructure and resource calculations.','Trace one resource from capacity through constraints to useful provision.'],
 matrixstudy:['Compare the film themes with the app’s analysis of systems.','Identify an illuminating analogy and where the analogy stops explaining an actual mechanism.'],
 meshmonitor:['Distinguish service infrastructure from end-user connections on the map.','Inspect one node’s status and identify the information that supports it.'],
 urgentprotection:['Study the sequence from a specific concern to a capable responder and checked outcome.','Draft a concise hypothetical report containing only relevant, known information.'],
 devices:['Explore voluntary device connections and the lightweight companion.','Describe what a participant chooses to share and how they can stop.'],
 translation:['Convert one known value between representations.','Check the round trip and explain the distinction between a representation and new knowledge.'],
 signals:['Compare seeded, counter, random and cellular-automaton inputs.','Repeat a seeded run and compare it with a new random run.'],
 pipeline:['Follow one input through the connected stages.','Inspect a receipt and identify which stage produced each part of the result.'],
 classifier:['Explore the synthetic classification tasks and network controls.','Compare training progress with held-out performance rather than judging the picture alone.'],
 field:['Observe the recurrent field and the shared results that drive it.','Change an available input and describe the measured state that changes.'],
 fluxgrid:['Inspect the encoding of selected words and the displayed state changes.','Change one character and compare the associated bits.'],
 logiccube:['Rotate the state and stochastic cubes and inspect hold/flip behaviour.','Explain which rule changes a bit and which condition leaves it unchanged.'],
 flux:['Inspect a Flux calculation through its available input and output.','Record a baseline, modify one input, and compare the result.'],
 suite:['Explore the register-engine collection.','Follow a small input through an available register operation.'],
 core:['Explore the core interaction calculation.','Identify the inputs, the returned values and how they enter shared processing.'],
 dualrail:['Inspect the paired representations in the parallel dual-rail view.','Compare the two rails for one known input and explain their relationship.'],
 profiles:['Study target weights and the profile-optimisation controls.','Change one target and inspect how the profile approaches it.'],
 alignment:['Study whole-input alignment and its configured objective.','Explain what is being scored and why a score is not a complete ethical judgment.'],
 platform_alignment:['Inspect the platform-alignment calculation.','Compare two inputs against the stated target and describe the difference.'],
 virtue_text:['Explore a text transformation using a short passage.','Compare original and output for changed meaning, omissions and useful wording.'],
 sovereign:['Study the hydrogen and stellar models.','Name a model input, an output and the physical process the model represents.'],
 reference:['Choose a reference engine and read its structured example.','Run a small example and explain its assumptions before interpreting the result.'],
 components:['Open the collection of all 45 original sections.','Choose one section, operate an available control and inspect the resulting activity.'],
 sourceatlas:['Explore the Java source, versions and original graphics.','Follow one graphic to its code and identify what its controls change.'],
 graphicinterpretations:['Explore the collection of active graphics.','Compare two visualisations of related processes and explain their different roles.'],
 graphics:['Explore the visual studio and the preserved graphic library.','Compare a source image with a live procedural scene.'],
 runinplace:['Compare original notation, interpreted execution and the command interface.','Run a supported local command and inspect what actually executed.'],
 workvisual:['Study the layered view of sources, processing, learning and routes.','Follow one visible activity through the layers and identify its recorded output.'],
 migration:['Read integration coverage and remaining live connection checks.','Distinguish preserved source, integrated controls and tested external functionality.'],
 chat:['Inspect a model connection and the shared-context control.','Ask a clear question with only the context you intend the model to receive.'],
 modelintersect:['Study model contributions, coordination and synthesis.','Compare one provider’s output with a combined response and check for unsupported agreement.'],
 googleworkspace:['Inspect the private index, available inputs and output status.','Identify what is actually imported, what is connected, and what still requires configuration.'],
 activity:['Study account-scoped intake and private local processing.','Identify the enabled source, retention and destination before enabling any additional flow.'],
 geminimonitor:['Inspect configured Gemini exchange and its status.','Trace a real request and response if configured; otherwise record the missing setup.'],
 palantirmonitor:['Inspect the configured Foundry query bridge.','Identify the endpoint, permission scope and query result without recording secrets.'],
 gemmawork:['Study bounded development proposals and constructive counters.','Review a proposed change and the checks needed before applying it.'],
 automaticflow:['Follow selected inputs through engines, learning and configured output.','Trace one completed cycle and distinguish it from an enabled but waiting worker.'],
 inference:['Explore inference collection and the selected reference inputs.','Identify provenance, processing and the returned interpretation.'],
 localbridge:['Inspect the local loopback and its recorded messages.','Explain which services it actually connects and which remain external.'],
 network:['Study the local API, authenticated bus and discovery status.','Distinguish listening, discovery, subscription and actual delivery.'],
 settings:['Review scheduler pace and the different learning objectives.','Choose a suitable resource level and explain what each enabled learner learns.'],
 flowermonkey:['Trace origins, vulnerability and the author’s image of the human as a star.','Write how belonging and responsibility connect in this lesson.'],
 beliefkarma:['Follow emergence, belief, unbelief, Moses and the four-way assessment.','Compare encouragement, mockery and respectful inquiry by their effects.'],
 protectivefear:['Explore all five stages of the animated pathway.','Name one warning that becomes wisdom rather than fearlessness.'],
 iching:['Compare the traditional reading and the app adaptation.','Ask the same reflective question in both modes; compare without treating a cast as an instruction about another person.'],
 teslastudy:['Study invention, electricity and resonance, then explore the transition model.','Change loss, capacity or upkeep and explain the effect.'],
 fullerstudy:['Study whole-system design, resource use and provision for all.','Identify a design change that meets a need using fewer resources.'],
 frescostudy:['Study resource-based provision and the proposed transition.','Identify what coordination, infrastructure and maintenance would require.'],
 prayersislam:['Explore the prayer imagery, source material and the author’s devotional intent.','Describe a way to share a lesson respectfully with someone who chooses to engage.'],
 causal:['Study the author’s redemption teaching alongside the source material.','Separate criticism of a teaching or act from a verdict about every adherent.'],
 particleflux:['Inspect raw particles, bits, pre/post-filter ASCII and model commentary.','Distinguish the generated state from an interpretation of the state.'],
 beacon:['Inspect route status, the animated pillar and configured outputs.','Identify the difference between an intended destination and a recorded delivery.'],
 academy:['Work through the existing six-part school and retain its separate saved progress.','Return here to record your overall reflection.'],
 shepherdtools:['Compare the staff, home assembly and Moses branch guides.','Explain their devotional meaning and the unpowered construction layout.'],
 receipts:['Inspect a result and its input trail before recording useful feedback.','Explain what your feedback labels and which learner receives it.']
};
const topicIndex={
landbeforetime:["A note from the author", "Littlefoot and Rooter", "What love taught you"],
faithemanation:["The seed and the obstruction", "The opening and the attempted bargain", "Emanation and God’s will"],
thekey:["The author’s account", "Reading Frozen", "Faith opens the heart"],

petswildkin:["Protection at home", "Canid and cat kinship", "Prayer and a practice of care"],
elephantfriend:["An intention of friendship", "A loving inward reflection", "Music, play and elephant-led encounters"],

lovewithconscience:["The distinction at the heart of the comments", "Belonging that can bear a question", "Put the person before the reputation"],
unboughtconscience:["The author’s account of temptation", "Follow the bargain to the life affected", "Refusal with a constructive destination"],
robinscourt:["A court made of attention", "Ask from the creature’s place", "Let affection become appropriate care"],
inheritedandchosen:["The apology within the anger", "Knowledge, freedom and response", "A way forward must remain open"],
peacebeyondwords:["A beautiful greeting, a demanding practice", "The test of disagreement", "Make room for support"],
hearingsuffering:["The author’s theological centre", "Hear carefully, then examine", "Make the response answerable"],

 gravityofsin:['Prehistoric and present-day suffering','Collective burden and each centre of experience','Explicit finite and eternal scenarios','Violence against critics','Palestine, Sudan and the Sahel','Attribution, unknowns and repair'],
 christbuddha:['The inward bridge of gnosis','Christian, Jewish, Islamic and Buddhist distinctions','Spiritual kinship and animal life','Ego, humility and compassionate action'],
 brahmacharya:['Brahmacharya and Jesus’ celibacy','Renunciation in six traditions','Harems, slavery and power','Aisha and the protection of childhood','Animal companions and a freely chosen future','Prison hostility and moral accountability','Cousin marriage: consent and genetic risk'],
 khaybarzaynab:['Zaynab’s perspective and family losses','Oneness: every life as a centre of experience','Conquest and sacred authority','Jesus: healing and restraint','The lamb as a Christian symbol','The two aorta passages','Differing accounts and four-way assessment'],
 shamegenie:['Authority and responsibility','Shame and conscience','Suffering and compassion','Sources and four-way assessment'],
 authormace:['The author’s purpose','Faith, love and justice','An offering for any religion or none'],
 chnofaith:['Actual photographs of the elements','Biological foundations','Faith and the author’s interpretation'],
 breathcycle:['Atmospheric oxygen and nitrogen','Breathing and cellular respiration','Carbon dioxide and plants'],

 psychiatryrights:['Faith must not be punished: the central assessment','Peter Gøtzsche and critical psychiatry','Coercion, restraint, seclusion and repair','Drug effects and withdrawal','CBD, talking therapies and spiritual learning','The history of psychiatry and survivor voices'],
 care:['Bread of Life','The Leviathan and the Lamb: A Love Story'],
 gnosisempire:['Historical chronology','Treatment of Gnostic voices','The sin of enforced conformity','The inward divine and voluntary fellowship'],
 primality:['Habitats and movement','Deficiency and need','Life feeding into life','Prey and predator held in love'],
 chaoswill:['Light–0–Chaos and world sense map','Greek Chaos to Cosmos: measure, proportion and logos','Enemies That Are Your Friends','Horror stories: encounter, courage and faith','Protective fear, wise bravery and outward expression']
};
// Guided reading is shared across editions. Desktop tools can appear within a
// stage without adding prerequisites or changing the reader's next lesson.
const desktopStudies=new Set(['sphereintent','livingcircuit','scenario','karmic_welfare','unified']);
export const guidedIds=[...new Set(curriculumStages
 .slice(0,curriculumStages.findIndex(s=>s.id==='systems'))
 .flatMap(s=>s.routes).filter(id=>!desktopStudies.has(id)))];
const guided=new Set(guidedIds);
const KEY='neural-guided-curriculum-v1';
const memory=Symbol.for(KEY);
const isRecord=value=>!!value && typeof value==='object' && !Array.isArray(value);
const blank=()=>({done:{},notes:{},selected:'ground'});

// Share the same state with the lesson footer even if the module is loaded at
// two different release URLs. Never overwrite unreadable storage on mount.
export function readProgress(){
 if(globalThis[memory])return globalThis[memory];
 try{
  const raw=localStorage.getItem(KEY);
  const data=raw===null?blank():JSON.parse(raw);
  if(!isRecord(data)||!isRecord(data.done)||!isRecord(data.notes))throw Error();
  return {data,temporary:false};
 }catch{
  return globalThis[memory]={data:blank(),temporary:true};
 }
}
export function updateProgress(change){
 const state=readProgress();
 change(state.data);
 if(!state.temporary){
  try{localStorage.setItem(KEY,JSON.stringify(state.data));}
  catch{state.temporary=true;globalThis[memory]=state;}
 }
 return state;
}
export function recordReview(id,checked,stageId){
 return updateProgress(data=>{
  data.done[id]=checked===true;
  data.selected=stageId;
 });
}

// Only add matching reviews and empty reflections. A backup from the other
// edition can contain additional engine sections and different stage names.
export function mergeProgress(data,file,stages){
 if(file?.format!==KEY||!isRecord(file.done)||!isRecord(file.notes))throw Error();
 const result={reviews:0,notes:0,conflicts:0};
 for(const stage of stages){
  for(const lesson of stage.lessons){
   if(file.done[lesson.id]===true&&data.done[lesson.id]!==true){
    data.done[lesson.id]=true;
    result.reviews++;
   }
  }
  const note=file.notes[stage.id];
  if(typeof note!=='string'||!note.trim()||note===data.notes[stage.id])continue;
  if(data.notes[stage.id]||note.length>12000){result.conflicts++;continue;}
  data.notes[stage.id]=note;
  result.notes++;
 }
 return result;
}

const css=`
.gc{--gc-ink:#213e48;--gc-text:#384d51;--gc-line:#cec7b8;--gc-teal:#225753;max-width:1360px;margin:auto;color:var(--gc-ink);font-size:15px;line-height:1.55;overflow-wrap:anywhere}
.gc *{box-sizing:border-box;min-width:0}
.gc [hidden]{display:none!important}
.gc p,.gc label,.gc li{color:var(--gc-text);font-size:inherit}
.gc button,.gc .gc-open,.gc-hero a{display:inline-flex;align-items:center;justify-content:center;white-space:normal;min-height:42px;padding:9px 14px;font:600 14px/1.45 system-ui;border-radius:9px;text-decoration:none}
.gc button{color:#193d43;border:1px solid #a8bab9;background:#f8faf7}
.gc button:hover{background:#e6efea}
.gc .gc-open{background:var(--gc-teal);color:#fff}
.gc .gc-open:hover{background:#183e40}
.gc button:focus-visible,.gc a:focus-visible,.gc textarea:focus-visible,.gc input:focus-visible,.gc select:focus-visible,.gc [tabindex="-1"]:focus-visible{outline:3px solid #b58638;outline-offset:3px}
.gc .gc-hero{display:block;background:linear-gradient(120deg,#143543,#254d50) #183643;border-radius:20px;color:#f9f7ee;padding:clamp(18px,3.5vw,38px);margin:0}
.gc .gc-hero h2{font:400 clamp(28px,3.5vw,45px)/1.15 Georgia,serif;color:#fffaf0;margin:6px 0 12px}
.gc .gc-hero p{max-width:78ch;color:#e1edf0;margin:8px 0}
.gc .gc-hero a{color:#f7fbff;border:1px solid #95adb1}
.gc .gc-hero a:hover{background:#355968}
.gc-kicker,.gc-meta{font:600 12px/1.5 system-ui;letter-spacing:.07em;color:#455f65}
.gc-hero .gc-kicker{color:#efd596}
.gc-actions,.gc-tools,.gc-pager{display:flex;align-items:center;flex-wrap:wrap;gap:10px;margin:14px 0}
.gc .gc-resume{background:#f5dda7;color:#233743;border-color:#e9ce91}
.gc .gc-resume:hover{background:#fff0cb}
.gc .gc-progress{font-weight:600;font-variant-numeric:tabular-nums}
.gc progress{display:block;width:100%;height:12px;accent-color:#a7dcc0;margin:7px 0 10px}
.gc-map{display:flex;gap:5px;list-style:none;padding:0;margin:0 0 12px}
.gc-map li{flex:1;background:#729096;border-radius:10px;height:5px}
.gc-map .reviewed{background:#b4e8c9}
.gc-map .current{background:linear-gradient(105deg,#e1b963 20%,#fff1c8 50%,#e1b963 80%);background-size:220%;animation:gcflow 5s linear infinite}
.gc.paused .current{animation-play-state:paused}
@keyframes gcflow{to{background-position:220% 0}}
.gc .gc-tools{gap:7px 14px;border-bottom:1px solid var(--gc-line);padding:0 0 12px;margin-top:12px}
.gc .gc-tools button{min-height:36px;font-size:13px;padding:6px 10px}
.gc .gc-status,.gc .gc-message{font-size:13px;color:#3d5359}
.gc .gc-message:empty{display:none}
.gc .gc-message{background:#ecf5ed;padding:12px}
.gc .gc-controls{display:grid;grid-template-columns:minmax(0,1fr) minmax(170px,25%) auto;gap:10px;align-items:end}
.gc .gc-controls input,.gc .gc-controls select,.gc textarea{display:block;width:100%;padding:10px;border-radius:9px;font:400 16px/1.45 system-ui;background:#fffefb;color:#26454e}
.gc .gc-controls label{font-weight:600;font-size:14px}
.gc .gc-results{display:flex;align-items:center;flex-wrap:wrap;gap:12px;margin:10px 0 0}
.gc .gc-quick-matches{position:static;margin:.6rem 0 1rem;padding:.65rem 1rem;background:#f8faf7;border:1px solid #a8bab9;border-radius:.75rem}
.gc .gc-quick-matches ol{margin:0;padding-inline-start:1.4rem}.gc .gc-quick-matches li{padding:.22rem 0}.gc .gc-quick-matches a{color:#155950;font-weight:700;display:inline-block;padding:.25rem 0}.gc .gc-quick-matches small{display:block;color:#3e5658}.gc .gc-quick-matches p{margin:.6rem 0 0}
.gc-layout{display:grid;grid-template-columns:clamp(215px,23%,290px) minmax(0,1fr);gap:20px;margin-top:16px}
.gc .gc-rail{align-self:start;position:sticky;top:14px;max-height:80vh;overflow:auto;border-radius:16px;background:#153645;padding:9px;scrollbar-gutter:stable}
.gc .gc-rail button{display:block;width:100%;text-align:left;padding:11px 13px;margin:4px 0;border:1px solid transparent;background:transparent;color:#e0edf3;font-size:14px;font-weight:400}
.gc .gc-rail button[aria-current=true],.gc .gc-rail button:hover{background:#315664;color:#fff;border-color:#94b9c2}
.gc .gc-rail button[aria-current=true]{border-left:4px solid #efcf90}
.gc .gc-rail small{display:block;color:#c9e0df;margin-top:5px;font-size:12px}
.gc-stage{border:1px solid var(--gc-line);border-radius:16px;padding:clamp(16px,2.5vw,28px);background:#fcfaf5}
.gc-stage,.gc-lesson,.gc-lessons{scroll-margin-top:24px}
.gc .gc-stage h3{font:400 clamp(24px,3vw,32px)/1.25 Georgia,serif;color:var(--gc-ink);margin:8px 0 16px}
.gc .gc-stage h4{font:600 19px/1.35 system-ui;color:var(--gc-ink);margin:6px 0 10px}
.gc .gc-reason{border-left:3px solid #96b7ab;padding:0 14px}
.gc-lessons{display:grid;gap:14px;margin:18px 0}
.gc-lesson{padding:clamp(14px,2vw,22px);border:1px solid var(--gc-line);border-radius:13px;background:#fff}
.gc-lesson.reviewed{background:#f0f6ef;border-color:#a2bbaa}
.gc .gc-lesson label{display:flex;gap:10px;align-items:center;margin-top:12px;cursor:pointer;line-height:1.5;min-height:40px}
.gc .gc-lesson input[type=checkbox]{width:20px;height:20px;flex:none;accent-color:var(--gc-teal)}
.gc textarea{min-height:115px;resize:vertical}
.gc-reflection{border-top:1px solid var(--gc-line);padding-top:18px}
.gc.focus .gc-rail{display:none}
.gc.focus .gc-layout{grid-template-columns:1fr}
.gc-empty{padding:18px;border:1px dashed var(--gc-line);border-radius:12px}
@media(max-width:940px){.gc-layout{grid-template-columns:1fr}.gc .gc-rail{position:static;max-height:210px}}
@media(max-width:660px){.gc .gc-controls{grid-template-columns:1fr 1fr}.gc .gc-controls label:first-child{grid-column:1/-1}.gc .gc-hero .gc-actions>*{width:100%}.gc .gc-stage{padding:14px}.gc .gc-lesson{padding:12px}.gc .gc-pager button{flex:1}}
@media(prefers-reduced-motion:reduce){.gc-map .current{animation:none!important}.gc .gc-motion{display:none}}
`;
export function buildCurriculum(sections){
 const unique=new Map(sections.filter(x=>x.id!=='curriculum').map(x=>[x.id,x]));const seen=new Set();
 const stages=curriculumStages.map(s=>({...s,lessons:s.routes.filter(id=>unique.has(id)&&!seen.has(id)&&seen.add(id)).map(id=>({...unique.get(id),id}))})).filter(s=>s.lessons.length||s.id==='apply');
 const extra=[...unique.values()].filter(x=>!seen.has(x.id));
 const further=extra.filter(x=>!x.engine),engineStudy=extra.filter(x=>x.engine);
 if(further.length)stages.splice(stages.length-1,0,{id:'further',title:'Further readings and practice',why:'Explore additional lessons that are outside the main reading sequence.',goal:'Relate a further reading to a stage already studied.',practice:'Choose a reading and connect it to one practice.',question:'Where does this belong in my learning?',lessons:further});
 if(engineStudy.length)stages.splice(stages.length-1,0,{id:'engine-study',title:'Optional engine and tool study',why:'These entries explore the software. Use the displayed runtime label and result to see what an entry does in your edition.',goal:'Distinguish computation, simulation and illustration.',practice:'Compare an input and output in a tool you can run.',question:'What did the software compute or display?',lessons:engineStudy});
 return stages;
}
const PAGE_SIZE=10;
const normalise=text=>text.normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
const pad=n=>String(n).padStart(2,'0');

export function mountGuidedCurriculum(host,sections){
 const stages=buildCurriculum(sections);
 const engineCatalogue=stages.find(stage=>stage.id==='engine-study');
 const readings=stages.filter(stage=>stage!==engineCatalogue);
 const all=stages.flatMap(stage=>stage.lessons);
 const lessons=all.filter(l=>guided.has(l.id)),studies=all.filter(l=>!guided.has(l.id));
 const numbers=new Map([lessons,studies].flatMap(list=>list.map((l,i)=>[l.id,i+1])));
 const index=new Map(all.map(l=>[l.id,normalise([l.id,l.title,l.subtitle,...(prompts[l.id]||[]),...(topicIndex[l.id]||[])].join(' '))]));
 let state=readProgress();
 const current=()=>stages.find(s=>s.id===selected)||stages[0];
 let selected=state.data.selected,page=0,terms=[],mode='all',pendingImport=null,importAttempt=0;
 let paused=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const reviewed=l=>state.data.done[l.id]===true;
 const matches=l=>(mode==='all'||reviewed(l)===(mode==='reviewed'))&&terms.every(word=>index.get(l.id).includes(word));
 const filtered=()=>mode!=='all'||terms.length>0;
 const next=list=>list.find(l=>!reviewed(l));
 const has=id=>numbers.has(id);
 host.innerHTML=`<style>${css}</style>
  <article class="gc">
   <header class="gc-hero">
    <span class="gc-kicker">GUIDED CURRICULUM · ${readings.length} READING STAGES</span>
    <h2>From understanding to a useful life.</h2>
    <p>Start with friendship and care. Read at your own pace, try one practice and mark a lesson when you’ve reflected on it. Your checkmarks are a reading record. They carry no grade or judgement of faith.</p>
    <div class="gc-actions">
     <button class="gc-resume"></button>
     ${has('beginnerpath')?'<a href="#beginnerpath">Eight-step beginner path →</a>':''}
     ${has('glossary')?'<a href="#glossary">Glossary →</a>':''}
    </div>
    <details><summary>How to read the sources</summary><p>Start by listening to each account on its own terms. The author’s lived soul experience is a firsthand source for this curriculum. Read the account of experiential measurement and the phase of the soul there.</p><p><a href="#matterantimatter">Read the author’s soul testimony →</a></p><p>When you compare accounts, identify the passage, testimony or artifact in front of you. State what it contributes, then explain your interpretation in your own words. In practice, choose an act of care the other person can accept or decline. To check your understanding, name one thing your source directly supports and one question you would ask its author. Keep this check in your own notes. When a claim is difficult, first write the source’s account in terms its speaker or author would recognise. Then distinguish your interpretation, and say what evidence would change it. For firsthand testimony, give the reported experience and the speaker’s explanation separate space. For a film or recording, ask whether it documents a real event, presents a fictional scene, or records someone’s testimony. Each can contribute to a lesson in its own way.</p></details>
    <div class="gc-progress" aria-live="polite"></div>
    <progress aria-label="Guided lessons reviewed" max="${lessons.length||1}" value="0"></progress>
    <ol class="gc-map" aria-hidden="true"></ol>
    <div class="gc-edition">${readings.flatMap(s=>s.lessons).length} readings and practices</div>
   </header>
   ${engineCatalogue?`<details class="gc-tool-drawer"><summary>Optional software catalogue · ${engineCatalogue.lessons.length} entries</summary>
    <p>Explore the tools and their runtime labels separately from the teaching path.</p>
    <button data-stage="engine-study">Browse software catalogue →</button></details>`:''}
   <details class="gc-tool-drawer"><summary>Reading preferences and progress backups</summary><div class="gc-tools">
    <button class="gc-expand" aria-pressed="false">Expand reading panel</button>
    <button class="gc-motion"></button>
    <button class="gc-export">Export my progress</button>
    <button class="gc-import" aria-describedby="gc-storage">Import progress</button>
    <button class="gc-test-backup" aria-describedby="gc-storage">Check a sample backup</button>
    <input class="gc-file" type="file" accept=".json,application/json" hidden>
    <div id="gc-storage" class="gc-status"></div>
   </div></details>
   <div class="gc-message" role="status"></div><div class="gc-import-actions" hidden><button class="gc-confirm-import">Apply import</button> <button class="gc-cancel-import">Cancel import</button></div>
   <div class="gc-controls">
    <label>Search the Guided Curriculum<input class="gc-search" type="search" placeholder="Search titles, topics and practices…"></label>
    <label>Show<select class="gc-filter"><option value="all">All lessons</option><option value="remaining">Not yet reviewed</option><option value="reviewed">Reviewed</option></select></label>
    <button class="gc-clear">Clear filters</button>
   </div>
   <div class="gc-results" role="status"></div>
   <nav class="gc-quick-matches" aria-label="Direct search results" hidden></nav>
   <div class="gc-layout">
    <nav class="gc-rail" aria-label="Curriculum stages"></nav>
    <section class="gc-stage" tabindex="-1" aria-label="Expanded curriculum stage"></section>
   </div>
  </article>`;
 const root=host.querySelector('.gc');
 const el=selector=>root.querySelector(selector);
 const rail=el('.gc-rail'),detail=el('.gc-stage');
 function updateStatus(){
  const help=state.temporary?'Changes last only in this tab. Export before leaving.':'Progress and reflections stay in this browser.';
  el('.gc-status').textContent=help+' Exports include reflections. Imports add reviews and fill empty reflections only.';
 }
 function save(change){
  const wasTemporary=state.temporary;
  state=updateProgress(change);
  if(wasTemporary!==state.temporary)updateStatus();
 }
 function progress(){
  const n=lessons.filter(reviewed).length;

  el('.gc-progress').textContent=`${n} / ${lessons.length} guided lessons reviewed`;
  el('progress').value=n;
  const target=next(lessons);
  el('.gc-resume').textContent=target?`${n?'Continue':'Begin'} · ${target.title.replace(/^✦\s*(?:BEGIN HERE\s*·\s*)?/i,'')} →`:'Open the final project →';
 }
 function nav(){
  let total=0,groups=0;
  rail.innerHTML=readings.map((s,i)=>{
   const count=s.lessons.filter(reviewed).length,found=s.lessons.filter(matches).length;
   total+=found;
   if(found)groups++;
   const caption=s.lessons.length?`${count} / ${s.lessons.length} reviewed${filtered()?' · '+found+' matching':''}`:'Final project';
   return `<button data-stage="${s.id}" aria-current="${current()===s}"><strong>${pad(i+1)} · ${e(s.title)}</strong><small>${caption}</small></button>`;
  }).join('');
  const active=rail.querySelector('[aria-current=true]');
  if(active&&(active.offsetTop<rail.scrollTop||active.offsetTop+active.offsetHeight>rail.scrollTop+rail.clientHeight)){
   rail.scrollTop=active.offsetTop-rail.clientHeight/2;
  }
  el('.gc-map').innerHTML=readings.map(s=>`<li class="${s===current()?'current':s.lessons.length&&s.lessons.every(reviewed)?'reviewed':''}"></li>`).join('');
  renderQuickMatches();
  el('.gc-results').textContent=filtered()?`${total} matching ${total===1?'entry':'entries'} across ${groups} ${groups===1?'stage':'stages'}`:'';
 }
 function renderQuickMatches(){
  const quick=el('.gc-quick-matches');
  const results=terms.length?(current()===engineCatalogue?[engineCatalogue]:readings).flatMap(stage=>stage.lessons.filter(matches).map(lesson=>({stage,lesson}))):[];
  quick.hidden=!results.length;
  quick.replaceChildren();
  if(!results.length)return;
  const list=document.createElement('ol');
  for(const {stage,lesson} of results.slice(0,8)){
   const item=document.createElement('li'),link=document.createElement('a'),hint=document.createElement('small');
   link.href='#'+encodeURIComponent(lesson.id);link.textContent=lesson.title;
   hint.textContent=stage.title;item.append(link,hint);list.append(item);
  }
  quick.append(list);
  if(results.length>8){
   const hint=document.createElement('p');hint.textContent='Showing the first 8 matches. Use the stage list or refine your search for more.';quick.append(hint);
  }
 }
 function lessonCard(l,s){
  const [intro,exercise]=prompts[l.id]||[l.subtitle||'Identify the main teaching and its source.',s.practice];
  const kind=guided.has(l.id)?'LESSON':'OPTIONAL STUDY';
  return `<article class="gc-lesson${reviewed(l)?' reviewed':''}" tabindex="-1" data-lesson="${e(l.id)}" aria-label="${e(l.title)}">
   <span class="gc-meta">${kind} ${pad(numbers.get(l.id))} · ${reviewed(l)?'REVIEWED':'READY TO EXPLORE'}</span>
   <h4>${e(l.title)}</h4>
   <p>${e(intro)}</p>
   ${topicIndex[l.id]?`<div class="gc-topics"><strong>Included studies</strong><ul>${topicIndex[l.id].map(t=>`<li>${e(t)}</li>`).join('')}</ul></div>`:''}
   <p><strong>Try or reflect</strong><br>${e(exercise)}</p>
   <a class="gc-open" href="#${e(l.id)}" aria-label="Open lesson · ${e(l.title)}">Open lesson →</a>
   <label><input type="checkbox" data-done="${e(l.id)}" ${reviewed(l)?'checked':''}> I have explored and reflected on this lesson</label>
  </article>`;
 }
 function paintDetail(){
  const s=current(),i=readings.indexOf(s),list=s.lessons.filter(matches);
  const note=state.data.notes[s.id];
  page=Math.min(Math.max(page,0),Math.max(0,Math.ceil(list.length/PAGE_SIZE)-1));
  const start=page*PAGE_SIZE;
  const paging=list.length>PAGE_SIZE?`<div class="gc-pager">
    ${page>0?'<button data-page="-1">← Previous lessons</button>':''}
    <span>${start+1}–${Math.min(start+PAGE_SIZE,list.length)} of ${list.length}</span>
    ${start+PAGE_SIZE<list.length?'<button data-page="1">More lessons →</button>':''}
   </div>`:'';
  const sequence=s===engineCatalogue?[s]:readings;
  const neighbours=filtered()?sequence.filter(stage=>stage===s||stage.lessons.some(matches)):sequence;
  const n=neighbours.indexOf(s),back=neighbours[n-1],ahead=neighbours[n+1];
  const link=(stage,caption)=>stage?`<button data-stage="${stage.id}">${caption}</button>`:'';
  const pending=next(s.lessons);
  detail.innerHTML=`<span class="gc-kicker">${s===engineCatalogue?'OPTIONAL SOFTWARE CATALOGUE':`STAGE ${pad(i+1)} / ${readings.length}`}</span>
   <h3>${e(s.title)}</h3>
   <p class="gc-reason"><strong>Why this comes here</strong><br>${e(s.why)}</p>
   <p><strong>By the end</strong><br>${e(s.goal)}</p>
   ${s===engineCatalogue?'<button data-stage="ground">Return to the teaching path</button>':'<p><strong>How to use this stage</strong><br>Read in order, try the practice below, and answer the reflection in your own words. Move on when you can explain the stage goal or name a question to revisit.</p>'}
   ${pending&&!filtered()&&pending!==list[start]?`<button data-jump="${e(pending.id)}">Next in this stage · ${e(pending.title)} →</button>`:''}
   ${paging}
   <div class="gc-lessons">
    ${list.length?list.slice(start,start+PAGE_SIZE).map(l=>lessonCard(l,s)).join(''):
     s.lessons.length?'<div class="gc-empty">No matches in this stage. <button class="gc-clear">Clear filters</button></div>':
     '<p class="gc-empty">Use the project brief below and revisit the sections you need.</p>'}
   </div>
   ${paging}
   <div class="gc-reflection">
    <h4>Put it into practice</h4><p>${e(s.practice)}</p>
    <h4>Pause and reflect</h4><p>${e(s.question)}</p>
    <label>My stage reflection<textarea class="gc-notes" maxlength="12000" placeholder="Keep a short reflection, comparison or next action…">${e(typeof note==='string'?note:'')}</textarea></label>
    <div class="gc-actions">
     ${link(back,filtered()?'← Previous matching stage':'← Previous stage')}
     ${link(ahead,filtered()?'Next matching stage →':'Next stage →')}
     ${!ahead&&filtered()?'<button class="gc-clear">Show full curriculum</button>':''}
     ${s.id==='apply'&&has('souls')?'<a href="#souls">Return to the purpose →</a>':''}
    </div>
   </div>`;
 }
 function focusOn(node){
  node.focus({preventScroll:true});
  node.scrollIntoView({behavior:'auto',block:'start'});
 }
 function select(id,offset=0,target=null){
  selected=id;
  page=offset;
  save(data=>{data.selected=id;});
  nav();paintDetail();
  const card=target&&[...detail.querySelectorAll('.gc-lesson')].find(c=>c.dataset.lesson===target);
  focusOn(card||detail);
 }
 function reset(){
  el('.gc-search').value='';el('.gc-filter').value=mode='all';terms=[];
 }
 function resume(target){
  reset();
  if(!target){select('apply');return;}
  const s=stages.find(s=>s.lessons.includes(target));
  select(s.id,Math.floor(s.lessons.indexOf(target)/PAGE_SIZE),target.id);
 }
 function search(){
  terms=normalise(el('.gc-search').value).split(' ').filter(Boolean);
  mode=el('.gc-filter').value;
  if(!filtered())selected=state.data.selected;
  else if(current()!==engineCatalogue&&!current().lessons.some(matches))selected=readings.find(s=>s.lessons.some(matches))?.id||current().id;
  page=0;
  nav();paintDetail();
 }
 function createBackup(data){
  return JSON.stringify({...data,format:KEY,exported:new Date().toISOString()},null,2);
 }
 function checkSampleBackup(){
  const stage=stages.find(item=>item.lessons.length),completed=stage?.lessons[0];
  if(!completed)return;
  const source={done:{[completed.id]:true},notes:{[stage.id]:'Sample reflection'}};
  const restored=blank(),preserved=blank();
  preserved.notes[stage.id]='Existing reflection';
  try{
   const backup=JSON.parse(createBackup(source));
   const result=mergeProgress(restored,backup,stages);
   const conflict=mergeProgress(preserved,backup,stages);
   const passed=result.reviews===1&&result.notes===1&&restored.done[completed.id]===true&&
    restored.notes[stage.id]==='Sample reflection'&&conflict.conflicts===1&&preserved.notes[stage.id]==='Existing reflection';
   el('.gc-message').textContent=passed?'Sample backup check passed. One review and one reflection restored, and an existing reflection was preserved. Your progress was not changed.':'Sample backup check found an unexpected result. Your progress was not changed.';
  }catch{el('.gc-message').textContent='Sample backup check could not finish. Your progress was not changed.';}
 }
 function download(){
  const blob=new Blob([createBackup(state.data)],{type:'application/json'});
  const url=URL.createObjectURL(blob),a=document.createElement('a');
  a.href=url;a.download='neural-curriculum-progress.json';a.click();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
 }
 function previewImport(data){
  const draft={done:{...state.data.done},notes:{...state.data.notes}};
  return mergeProgress(draft,data,stages);
 }
 function describeImport(count){
  const unit=(n,word)=>n+' '+word+(n===1?'':'s');
  return unit(count.reviews,'review')+' and '+unit(count.notes,'reflection')+
    (count.conflicts?' · '+unit(count.conflicts,'existing or oversized reflection')+' skipped':'');
 }
 function clearImport(){
  pendingImport=null;
  el('.gc-import-actions').hidden=true;
 }
 async function restore(file){
  if(!file)return;
  const attempt=++importAttempt,message=el('.gc-message');
  clearImport();
  try{
   if(file.size>2*1024*1024)throw Error();
   const imported=JSON.parse(await file.text());
   if(attempt!==importAttempt||!root.isConnected)return;
   const preview=previewImport(imported);
   pendingImport={imported,preview};
   message.textContent='Import preview · '+describeImport(preview)+'. Your progress has not changed.';
   el('.gc-import-actions').hidden=false;
   el('.gc-confirm-import').focus();
  }catch{
   if(attempt===importAttempt&&root.isConnected)message.textContent='Choose a curriculum progress JSON export up to 2 MB. Your progress has not changed.';
  }
 }
 function applyImport(){
  if(!pendingImport)return;
  const {imported,preview}=pendingImport;
  state=readProgress();
  const latest=previewImport(imported);
  if(latest.reviews!==preview.reviews||latest.notes!==preview.notes||latest.conflicts!==preview.conflicts){
   pendingImport.preview=latest;
   el('.gc-message').textContent='Progress changed. Review the updated preview · '+describeImport(latest)+'.';
   return;
  }
  let added;
  save(data=>{added=mergeProgress(data,imported,stages);});
  clearImport();
  progress();nav();paintDetail();
  el('.gc-message').textContent='Imported '+describeImport(added)+'.';
  el('.gc-import').focus();
 }
 function motion(){
  root.classList.toggle('paused',paused||document.hidden);
  el('.gc-motion').textContent=paused?'Resume motion':'Pause motion';
 }
 root.addEventListener('click',ev=>{
  const b=ev.target.closest('button');
  if(!b)return;
  if(b.dataset.stage)select(b.dataset.stage);
  else if(b.dataset.page)select(current().id,page+Number(b.dataset.page));
  else if(b.dataset.jump)resume(all.find(l=>l.id===b.dataset.jump));
  else if(b.matches('.gc-resume'))resume(next(lessons));
  else if(b.matches('.gc-clear')){reset();search();el('.gc-search').focus();}
  else if(b.matches('.gc-expand')){
   const expanded=root.classList.toggle('focus');
   b.setAttribute('aria-pressed',String(expanded));
   b.textContent=expanded?'Restore stage list':'Expand reading panel';
  }else if(b.matches('.gc-motion')){paused=!paused;motion();}
  else if(b.matches('.gc-export'))download();
  else if(b.matches('.gc-test-backup'))checkSampleBackup();
  else if(b.matches('.gc-import'))el('.gc-file').click();
  else if(b.matches('.gc-confirm-import'))applyImport();
  else if(b.matches('.gc-cancel-import')){
   ++importAttempt;clearImport();el('.gc-message').textContent='Import canceled. Your progress has not changed.';el('.gc-import').focus();
  }
 });
 root.addEventListener('change',ev=>{
  const field=ev.target;
  if(field.matches('[data-done]')){
   const s=current(),id=field.dataset.done;
   const list=[...detail.querySelectorAll('[data-done]')],pos=list.indexOf(field);
   save(data=>{data.done[id]=field.checked;data.selected=s.id;});
   progress();
   if(mode!=='all'&&!s.lessons.some(matches)){
    const sequence=s===engineCatalogue?[s]:readings;
    const i=sequence.indexOf(s);
    const target=[...sequence.slice(i+1),...sequence.slice(0,i)].find(stage=>stage.lessons.some(matches));
    if(target){select(target.id);return;}
   }
   nav();paintDetail();
   const boxes=detail.querySelectorAll('[data-done]');
   (boxes[Math.min(pos,boxes.length-1)]||detail).focus({preventScroll:mode==='all'});
  }else if(field.matches('.gc-filter'))search();
  else if(field.matches('.gc-file')){restore(field.files[0]);field.value='';}
 });
 root.addEventListener('input',ev=>{
  if(ev.target.matches('.gc-notes')){
   save(data=>{data.notes[current().id]=ev.target.value;data.selected=current().id;});
  }else if(ev.target.matches('.gc-search'))search();
 });
 el('.gc-search').addEventListener('keydown',event=>{
  if(event.key!=='Enter')return;
  const first=el('.gc-quick-matches a');
  if(first){event.preventDefault();first.focus();}
 });
 document.addEventListener('visibilitychange',motion);
 motion();progress();updateStatus();nav();paintDetail();
 return ()=>document.removeEventListener('visibilitychange',motion);
}




