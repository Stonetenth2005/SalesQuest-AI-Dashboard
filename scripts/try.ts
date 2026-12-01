/**
 * Try the engine on a real screenshot:
 *   npm run try -- <image path or URL> <claimed amount> [digital|cash]
 */
import { verifyReceipt } from '../src/engine';
import { recognizeText } from '../src/recognize';
import type { PaymentType } from '../src/types';

const [image, amountArg, typeArg = 'digital'] = process.argv.slice(2);
if (!image || !amountArg) {
    console.error('Usage: npm run try -- <image path or URL> <claimed amount> [digital|cash]');
    process.exit(1);
}

let rawText = '';
const { decision, analysis } = await verifyReceipt(image, Number(amountArg), typeArg as PaymentType, async (url) => {
    rawText = await recognizeText(url);
    return rawText;
});

console.log('--- OCR text ---\n' + rawText.trim());
console.log('--- Analysis ---');
console.log(JSON.stringify({ ...decision, ...analysis }, null, 2));
