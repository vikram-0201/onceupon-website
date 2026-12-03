import test from 'node:test';
import assert from 'node:assert/strict';
import {PLAN_INR,YEARLY_SAVING_INR,identifyCountryCurrency,priceInCurrency,percentAnnualSaving,safeSampleName,storeLandingUrl} from './pricing.mjs';

test('plans are based strictly on INR prices given by the owner',()=>{
 assert.deepEqual(PLAN_INR,{monthly:199,annual:1499});
 assert.equal(YEARLY_SAVING_INR,889);
 assert.equal(percentAnnualSaving(),37);
});
test('only a valid source rate can create an estimated currency equivalent',()=>{
 assert.equal(priceInCurrency(199,'USD',{USD:.011}),2.19);
 assert.equal(priceInCurrency(1499,'EUR',{EUR:.01}),14.99);
 assert.equal(priceInCurrency(199,'INR',null),199);
 assert.equal(priceInCurrency(199,'USD',null),null);
 assert.equal(priceInCurrency(199,'USD',{USD:-1}),null);
});
test('country currency is read without using or saving a visitor IP',()=>{
 const info=identifyCountryCurrency({ip:'127.0.0.1',countryCode:'US',country:{name:'United States of America',currencies:[{code:'USD'}]}});
 assert.deepEqual(info,{countryCode:'US',countryName:'United States of America',currencyCode:'USD'});
 assert.equal(identifyCountryCurrency({countryCode:'bad'}),null);
});
test('demo sample name is treated as text, never HTML',()=>{
 assert.equal(safeSampleName('<script>Alex</script>'),'scriptAlex/script');
 assert.equal(safeSampleName('  '),'Little One');
});
test('QR links resolve to actual OnceUpon store gateway pages, never fake store listings',()=>{
 assert.equal(storeLandingUrl('android'),'https://onceupon.co.in/download/?store=android');
 assert.equal(storeLandingUrl('ios'),'https://onceupon.co.in/download/?store=ios');
 assert.equal(storeLandingUrl('other'),null);
});
