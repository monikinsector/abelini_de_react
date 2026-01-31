export function generateEventId(): string {
    const characters = 'abcdefghijklmnopqrstuvwxyz0123456789';
    const segments: string[] = [];
  
    for (let i = 0; i < 5; i++) {
        let segment = '';
        for (let j = 0; j < 7; j++) {
            segment += characters.charAt(
                Math.floor(Math.random() * characters.length)
            );
        }
        segments.push(segment);
    }
  
    const timestamp = Math.floor(Date.now() / 1000);
  
    return `${segments.join('-')}-${timestamp}`;
}