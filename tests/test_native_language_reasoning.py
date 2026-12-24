"""Exercise the natural-language solvers through isolated native chat sessions."""
import datetime
import itertools
import random
import unittest

from neural_app.broad_reasoning import respond
from neural_app.deliberation import Deliberation
from neural_app.native_dialogue import NativeDialogue
from neural_app.reasoning_engine import ReasoningEngine


def choices(question, answers):
    return question + '\nOptions:\n' + '\n'.join(
        f'({letter}) {answer}' for letter, answer in zip('ABCDEFG', answers))


class CalendarLanguage(unittest.TestCase):
    def test_both_routes_answer_free_form_without_a_system_clock(self):
        prompt = 'Today is 2024-02-28. What is the date tomorrow?'
        for result in (NativeDialogue(Deliberation()).send({'text': prompt})['work'],
                       ReasoningEngine({}).handle(prompt)):
            self.assertEqual(result['final_answer'], '2024-02-29')
            self.assertEqual(result['evidence']['resolved_today'], '2024-02-28')
            self.assertEqual(result['model_calls'], 0)

    def test_relative_dates_cross_month_year_and_leap_boundaries(self):
        rng = random.Random(817)
        for _ in range(100):
            anchor = datetime.date(1900, 1, 1) + datetime.timedelta(days=rng.randrange(100000))
            days = rng.randrange(1, 500)
            direction = rng.choice(('before', 'after'))
            expected = anchor + datetime.timedelta(days=days if direction == 'after' else -days)
            question = f'What date is {days} days {direction} {anchor.isoformat()}?'
            self.assertEqual(respond(question)['final_answer'], expected.isoformat())

    def test_weekday_and_elapsed_days(self):
        self.assertEqual(respond('What day of the week was 29 February 2024?')['final_answer'], 'Thursday')
        self.assertEqual(respond('How many days are there between February 28, 2024 and 2024-03-01?')['final_answer'], '2')
        self.assertEqual(respond('How many days between 2024-03-01 and 2024-02-28?')['final_answer'], '2')

    def test_month_boundary_and_relative_reference(self):
        cases = [
            ('Today is the last day of February 2000.', 'the day after tomorrow', '03/02/2000'),
            ('Today is the first day of March 1900.', 'yesterday', '02/28/1900'),
            ('Today is the last Friday of December 2024.', 'two weeks from today', '01/10/2025'),
            ('Three days ago was Jan 31, 2024.', 'one week ago', '01/27/2024'),
            ('The day after tomorrow is 01/01/2028.', 'today', '12/30/2027'),
            ('Rae was born on the last day of April in 1990. Today is her 21st birthday.', 'today', '04/30/2011'),
            ('Sam was born on 10 June 1990. Today is his 18-year-old birthday.', 'tomorrow', '06/11/2008'),
        ]
        for premise, movement, expected in cases:
            with self.subTest(premise=premise):
                text = choices(f'{premise} What is the date {movement} in MM/DD/YYYY?',
                               ['01/01/1901', expected])
                self.assertEqual(respond(text)['final_answer'], '(B)')

    def test_date_format_does_not_change_input_interpretation(self):
        prompt = 'Today is 2024-03-01. What is the date yesterday in DD/MM/YYYY?'
        self.assertEqual(respond(prompt)['final_answer'], '29/02/2024')
        prompt = 'Use DD/MM/YYYY. Today is 12/03/2024. What is the date tomorrow in MM/DD/YYYY?'
        self.assertEqual(respond(prompt)['final_answer'], '03/13/2024')

    def test_ambiguous_or_inconsistent_references(self):
        for text in ('What date is one month after 2025-01-31?',
                     'What date is 12 hours after 2025-03-09?',
                     'What date is one day after 2023-02-29?',
                     'Today is the fifth Monday of February 2024. What is the date tomorrow?'):
            with self.subTest(text=text):
                self.assertEqual(respond(text)['status'], 'needs-clarification')
        text = 'Today is 2024-05-01. Two days ago was 2024-04-28. What is the date tomorrow?'
        self.assertEqual(respond(text)['status'], 'conflicting-reference-dates')
        text = choices('Today is 03/01. What is the date yesterday in MM/DD/YYYY?', ['02/29/2028', '02/28/2027'])
        self.assertIsNone(respond(text))
        self.assertIsNone(respond('What date is one week after 2025-01-31?\nOptions:\n(A)'))


class OrderingLanguage(unittest.TestCase):
    def test_comparative_synonyms_and_permutations(self):
        products = ['socks', 'hats', 'jackets']
        for low, middle, high in itertools.permutations(products):
            question = (f'A store sells three products: socks, hats, and jackets. '
                        f'The {middle} are less expensive than the {high}. '
                        f'The {middle} are more expensive than the {low}.')
            options = [f'The {name} are the least expensive' for name in products]
            result = respond(choices(question, options))
            self.assertEqual(result['final_answer'], '(' + 'ABC'[products.index(low)] + ')')
            self.assertEqual(result['evidence']['consistent_orders'], 1)

    def test_free_form_queries_and_partial_order(self):
        prefix = ('There are four runners: Ali, Bo, Cy, and Dee. Ali finished ahead of Bo. '
                  'Bo finished ahead of Cy. Cy finished ahead of Dee. ')
        self.assertEqual(respond(prefix + 'Who finished second?')['final_answer'], 'Bo')
        self.assertEqual(respond(prefix.replace('Bo finished ahead of Cy. ', '') +
                                 'Who finished first?')['status'], 'needs-clarification')
        self.assertIsNone(respond(prefix + 'Everyone possibly tied. Who finished first?'))
        self.assertIsNone(respond(prefix + 'Which is the cheapest?'))


class ReferenceLanguage(unittest.TestCase):
    def test_articles_are_not_pronouns_and_answer_order_is_irrelevant(self):
        prefix = 'Identify the antecedent of the pronoun.\nSentence: '
        cases = [('The gardener advised the neighbor that she should wait.',
                  'The gardener should wait', 'The neighbor should wait', 1),
                 ('The gardener told the neighbor that she liked the puzzle.',
                  'The gardener liked it', 'The neighbor liked it', 2),
                 ('The gardener gave the neighbor a rake and told her to put it away.',
                  'Told the gardener', 'Told the neighbor', 1)]
        for sentence, first, second, answer in cases:
            readings = [first, second, 'Ambiguous']
            for permutation in itertools.permutations(readings):
                with self.subTest(sentence=sentence, permutation=permutation):
                    result = respond(choices(prefix + sentence, permutation))
                    self.assertEqual(result['final_answer'], '(' + 'ABC'[permutation.index(readings[answer])] + ')')

    def test_clarification_replaces_previous_inference(self):
        chat = NativeDialogue(Deliberation())
        statement = ('Explain the pronoun.\nSentence: The host told the guest that she liked the music.')
        chat.send({'text': choices(statement, ['The host liked it', 'The guest liked it', 'Ambiguous'])})
        clarified = chat.send({'text': 'Use interpretation B'})['work']
        self.assertEqual(clarified['status'], 'user-clarified')
        self.assertEqual(clarified['user_selected_interpretation']['label'], 'B')
        self.assertNotIn('final_answer', clarified)
        self.assertEqual(clarified['answer_source'], 'explicit-user-clarification')


class CausalLanguage(unittest.TestCase):
    def test_explicit_claims_override_word_overlap(self):
        for story, expected in [('The leak caused the outage.', 'Yes'),
                                ('The leak did not cause the outage.', 'No'),
                                ('The outage was not caused by the leak.', 'No'),
                                ('The outage was caused by the leak.', 'Yes')]:
            with self.subTest(story=story):
                result = respond(story + ' Did the leak cause the outage?')
                self.assertEqual(result['final_answer'], expected)
                self.assertEqual(result['model_calls'], 0)
                self.assertIn(story, result['evidence']['relevant_clauses'])

    def test_no_causal_conclusions_from_sequence_possibility_or_conflicts(self):
        for story in ['The leak preceded the outage.', 'The leak may have caused the outage.',
                      'The leak caused the outage. The leak did not cause the outage.',
                      'A storm caused the outage. The leak caused a puddle.']:
            with self.subTest(story=story):
                result = respond(story + ' Did the leak cause the outage?\nOptions:\n- Yes\n- No')
                self.assertEqual(result['status'], 'needs-clarification')
                self.assertNotIn('final_answer', result)


if __name__ == '__main__':
    unittest.main()
