import { createWorker } from 'tesseract.js';

async function testOCR() {
    try {
        console.log("Starting OCR test...");
        const worker = await createWorker('eng');
        console.log("Worker created.");
        const { data: { text } } = await worker.recognize('https://tesseract.projectnaptha.com/img/eng_bw.png');
        console.log("Recognition complete. Text length:", text.length);
        console.log("Text preview:", text.substring(0, 50));
        await worker.terminate();
        console.log("Worker terminated. Success!");
    } catch (err) {
        console.error("OCR Test failed:", err);
    }
}

testOCR();
