import { ArrowUpRight } from 'lucide-react';
import s from './LanguageIntro.module.css';

export default function LanguageIntro({onChoose, disabled}) {
  return <div className={s.face} data-language-intro inert={disabled} role="group" aria-labelledby="language-title">
    <h2 id="language-title" lang="pt-BR">Escolha seu idioma.</h2>
    <p lang="en">Choose your language.</p>
    <div className={s.choices}>
      <button type="button" lang="pt-BR" onClick={()=>onChoose('pt')}>Português<ArrowUpRight size={15}/></button>
      <button type="button" lang="en" onClick={()=>onChoose('en')}>English<ArrowUpRight size={15}/></button>
    </div>
  </div>;
}
