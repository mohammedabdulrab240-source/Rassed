import test from 'node:test';
import assert from 'node:assert/strict';
import { evaluateAdvisorRule, normalizeArabicAndEnglish } from './advisorEngine';

test('normalizes Arabic diacritics, alef variants, teh marbuta, and alef maksura', () => {
  assert.equal(normalizeArabicAndEnglish('السَّلَامُ عَلَيْكُمْ'), 'السلام عليكم');
  assert.equal(normalizeArabicAndEnglish('أَينَ التَّسْرِيبُ فِي الْمَغْسَلَةِ؟'), 'اين التسريب في المغسله؟');
  assert.equal(normalizeArabicAndEnglish('إلى'), 'الي');
});

test('السلام عليكم matches greeting rule, NOT money rule', () => {
  const res = evaluateAdvisorRule('السلام عليكم');
  assert.equal(res.ruleId, 'greeting');
});

test('all key advisor rules match in Arabic and English', () => {
  assert.equal(evaluateAdvisorRule('حساس S6 معطل؟').ruleId, 'sensors');
  assert.equal(evaluateAdvisorRule('How is my sensor?').ruleId, 'sensors');

  assert.equal(evaluateAdvisorRule('كم فاتورتي؟').ruleId, 'bill');
  assert.equal(evaluateAdvisorRule('How much is my bill?').ruleId, 'bill');

  assert.equal(evaluateAdvisorRule('شو بيصير بكرة؟').ruleId, 'weather');
  assert.equal(evaluateAdvisorRule('What is tomorrow forecast?').ruleId, 'weather');

  const master = evaluateAdvisorRule('تسريب حمام الماستر');
  assert.equal(master.ruleId, 'master-bath');
  assert.equal(master.problem, 2);

  const leak = evaluateAdvisorRule('وين التسريب؟');
  assert.equal(leak.ruleId, 'leak');
  assert.equal(leak.problem, 1);

  const ac = evaluateAdvisorRule('مكيف غرفة الأطفال');
  assert.equal(ac.ruleId, 'ac');
  assert.equal(ac.problem, 3);

  assert.equal(evaluateAdvisorRule('كيف أوفر؟').ruleId, 'saving');
  assert.equal(evaluateAdvisorRule('كم درهم صرفت؟').ruleId, 'money');
  assert.equal(evaluateAdvisorRule('استهلاك الكهرباء').ruleId, 'electricity');
  assert.equal(evaluateAdvisorRule('xyzzy unknown').ruleId, 'default');
});
