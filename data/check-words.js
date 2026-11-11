/* Word lists used by the gentle tactic checks (js/checks.js).
 * These are plain data: edit them freely. All words are lowercase.
 * A word that appears here only produces a tip; it never blocks anything. */
(function () {
  'use strict';
  var BM = (window.BM = window.BM || {});

  BM.CHECK_WORDS = {
    // Forms of "to be".
    be: ['be', 'am', 'is', 'are', 'was', 'were', 'being', 'been', "i'm", "you're", "he's", "she's",
         "they're", "we're", "it's", "isn't", "aren't", "wasn't", "weren't"],

    // Words that make a tactic negative.
    negative: ['not', 'never', "don't", 'dont', "won't", "can't", 'cannot', "isn't", 'without',
               "shouldn't", "wouldn't", "didn't", "doesn't"],

    // Feelings and states of being (adjectives and nouns). Playing a feeling
    // is the trap; these are the most common ones that sneak into tactics.
    emotion: ['angry', 'mad', 'furious', 'sad', 'happy', 'glad', 'upset', 'frustrated', 'jealous',
              'envious', 'scared', 'afraid', 'frightened', 'terrified', 'nervous', 'anxious', 'worried',
              'lonely', 'depressed', 'excited', 'hopeless', 'hopeful', 'desperate', 'confused',
              'annoyed', 'irritated', 'bitter', 'guilty', 'ashamed', 'embarrassed', 'proud', 'sorry',
              'heartbroken', 'grateful', 'thankful', 'resentful', 'helpless', 'vulnerable',
              'overwhelmed', 'content', 'brave', 'emotional',
              'betrayed', 'disappointed', 'exhausted', 'bored', 'shy',
              'okay',
              'sympathetic', 'defensive', 'emotions', 'feelings', 'anger',
              'sadness', 'happiness', 'grief', 'guilt', 'jealousy'],

    // Verbs that describe what happens inside the speaker rather than an
    // action aimed at another person.
    inner: ['feel', 'hate', 'fear', 'adore', 'desire', 'crave', 'love', 'like', 'envy', 'understand',
            'know', 'remember', 'realize', 'realise', 'believe', 'think', 'want', 'need', 'hope',
            'wish', 'worry', 'regret', 'enjoy', 'consider', 'contemplate', 'ponder', 'reflect',
            'decide', 'process', 'wonder', 'doubt', 'distrust', 'mourn', 'miss', 'dread', 'suffer',
            'cope', 'deal', 'relive', 'recall', 'imagine', 'dream', 'despise', 'detest', 'resent',
            'appreciate', 'agonize', 'agonise'],

    // Verbs you can't do TO someone (intransitive, or about yourself/things).
    solo: ['arrive', 'abstain', 'ascend', 'descend', 'aspire', 'appear', 'arise', 'exist', 'remain',
           'stay', 'wait', 'sit', 'stand', 'rest', 'sleep', 'pause', 'linger', 'wander', 'cry',
           'weep', 'sob', 'sigh', 'gasp', 'breathe', 'inhale', 'exhale', 'beam', 'glow', 'gleam',
           'bleed', 'cower', 'cringe', 'crawl', 'creep', 'drift', 'elapse', 'fade', 'fidget',
           'fizzle', 'flee', 'float', 'flop', 'flutter', 'frolic', 'giggle', 'hesitate', 'hover',
           'howl', 'hum', 'lurch', 'persist', 'procrastinate', 'prowl', 'quaver', 'recede', 'recoil',
           'reek', 'shrivel', 'skid', 'slink', 'sulk', 'wallow', 'ripen', 'scurry', 'wiggle',
           'freckle', 'evaporate', 'abdicate', 'abort', 'adapt', 'agree', 'apologize', 'apologise',
           'atone', 'assent', 'conform', 'congregate', 'concentrate', 'focus', 'dwell', 'retreat',
           'survive', 'succeed', 'fail', 'try', 'struggle',
           'behave', 'pretend',
           'laugh', 'smile', 'shrug', 'blush', 'rebel', 'relax', 'unwind',
           'fast', 'farm', 'fish', 'cook', 'drink', 'eat', 'fly', 'jog',
           'run', 'dance', 'perspire', 'complain', 'gossip', 'brag', 'boast', 'bubble', 'buzz'],

    // Words that tell us who the tactic is aimed at.
    target: ['him', 'her', 'them', 'you', 'me', 'us', 'everyone', 'everybody', 'someone', 'somebody',
             'mom', 'mother', 'dad', 'father', 'his', 'their', 'audience', 'partner', 'it']
  };
})();
