export function generateEventId(): string {
    const characters = 'abcdefghijklmnopqrstuvwxyz0123456789';
    const segments: string[] = [];

    const randomValues = new Uint32Array(35);
    globalThis.crypto.getRandomValues(randomValues);
  
    let valueIndex = 0;
    for (let i = 0; i < 5; i++) {
      let segment = '';
      for (let j = 0; j < 7; j++) {
        const randomIndex = randomValues[valueIndex] % characters.length;
        segment += characters.charAt(randomIndex);
        valueIndex++;
      }
      segments.push(segment);
    }
  
    const timestamp = Math.floor(Date.now() / 1000);
  
    return `${segments.join('-')}-${timestamp}`;
  }