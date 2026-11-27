import { ArrowUpRight } from 'lucide-react';
import s from './LanguageIntro.module.css';

export default function LanguageIntro({onChoose}) {
  return <main className={s.intro} data-language-intro aria-labelledby="language-title">
    <div className={s.monitor}>
      <div className={s.screen}>
        <h1 id="language-title" lang="pt-BR">Escolha seu idioma.</h1>
        <p lang="en">Choose your language.</p>
        <div className={s.choices}>
          <button type="button" lang="pt-BR" onClick={()=>onChoose('pt')}>Português<ArrowUpRight size={16}/></button>
          <button type="button" lang="en" onClick={()=>onChoose('en')}>English<ArrowUpRight size={16}/></button>
        </div>
      </div>
    </div>
  </main>;
}
