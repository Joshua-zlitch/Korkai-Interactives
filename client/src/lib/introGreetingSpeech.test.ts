import test from 'node:test';
import assert from 'node:assert/strict';
import {
  TAMIL_GREETING_LANG,
  TAMIL_GREETING_TEXT,
  createGreetingSpeechConfig,
  selectTamilVoice,
} from './introGreetingSpeech';

test('selectTamilVoice prioritizes ta-IN natural voices and falls back cleanly', () => {
  const voices = [
    { name: 'English US', lang: 'en-US' },
    { name: 'Generic Tamil SG', lang: 'ta-SG' },
    { name: 'Microsoft Pallavi Online (Natural) - Tamil (India)', lang: 'ta-IN' },
    { name: 'Basic Tamil IN', lang: 'ta-IN' },
  ];
  const picked = selectTamilVoice(voices);
  assert.equal(picked?.name, 'Microsoft Pallavi Online (Natural) - Tamil (India)');

  const fallback = selectTamilVoice([{ name: 'Tamil LK', lang: 'ta-LK' }]);
  assert.equal(fallback?.lang, 'ta-LK');

  assert.equal(selectTamilVoice([{ name: 'English', lang: 'en-GB' }]), null);
});

test('createGreetingSpeechConfig emits the exact Tamil greeting with ta-IN locale', () => {
  const config = createGreetingSpeechConfig([]);
  assert.equal(config.text, TAMIL_GREETING_TEXT);
  assert.equal(config.lang, TAMIL_GREETING_LANG);
  assert.ok(config.text.includes('வணக்கம்'));
  assert.ok(config.text.includes('கொற்கைக்கு அன்புடன் வரவேற்கிறோம்'));
  assert.equal(config.voice, null);
});
