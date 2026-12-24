'use client';
import dynamic from 'next/dynamic';
const ThreeCharacter = dynamic(() => import('@/components/ThreeCharacter'), { ssr: false });

export default function CharacterPreviewPage() {
  return (
    <main style={{ maxWidth: 900, margin: '0 auto', padding: '130px 20px 70px', textAlign: 'center' }}>
      <h1 style={{ fontSize: 40, fontWeight: 900, color: '#1e1b4b' }}>Orynez 3D Character Preview</h1>
      <p style={{ color: '#57536e', maxWidth: 620, margin: '12px auto 10px' }}>
        Drag to rotate or move him. Press the Orynez button, or tap his chest logo,
        to see the other costumes. Try Wave, Jump, Run and Fly.
      </p>
      <ThreeCharacter height={560} />
    </main>
  );
}
