import { Cormorant_Garamond } from 'next/font/google';
import { VelvetBirthdayTemplate } from '../../../components/wish-templates/velvet-birthday/VelvetBirthdayTemplate';

const cormorant = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  style: ['normal', 'italic'],
  variable: '--font-vb-serif',
});

export const metadata = {
  title: 'Velvet Midnight Birthday — Ishq',
  description:
    'Interactive birthday surprise with secret passcode gate, fairy lights, popping balloons, cake candle wish, memory deck, and wax-seal letter.',
};

export default function VelvetBirthdayDemoPage() {
  return (
    <div className={cormorant.variable}>
      <VelvetBirthdayTemplate />
    </div>
  );
}