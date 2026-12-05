import {createElement,useId} from 'react';
import './primitives.css';

export function Button({variant='primary',loading=false,loadingLabel='Aguarde…',disabled=false,type='button',className='',children,...props}) {
  return <button {...props} type={type} disabled={disabled||loading} aria-busy={loading||undefined} className={`ds-button ds-button-${variant} ${className}`}>
    {loading&&<span className="ds-spinner" aria-hidden="true"/>}{loading?loadingLabel:children}
  </button>;
}
export function Card({as:Tag='section',className='',children,...props}) {
  return createElement(Tag,{...props,className:`ds-card ${className}`},children);
}
// Ação única: usar conteúdo não interativo; não colocar links/inputs dentro do botão.
export function InteractiveCard({className='',children,...props}) {
  return <Button {...props} variant="outline" className={`ds-card ds-card-interactive ${className}`}>{children}</Button>;
}
function FieldControl({kind:Tag,label,error,hint,id,className='',children,...props}) {
  const generated=useId(),controlId=id||generated;
  const described=[props['aria-describedby'],hint&&`${controlId}-hint`,error&&`${controlId}-error`].filter(Boolean).join(' ')||undefined;
  return <div className={`ds-field ${className}`}>
    {label&&<label htmlFor={controlId}>{label}</label>}
    {createElement(Tag,{...props,id:controlId,'aria-invalid':error?true:props['aria-invalid'],'aria-describedby':described,className:'ds-input'},children)}
    {hint&&<small id={`${controlId}-hint`}>{hint}</small>}
    {error&&<small id={`${controlId}-error`} className="ds-field-error">{error}</small>}
  </div>;
}
export function Input(props) {return <FieldControl {...props} kind="input"/>;}
export function Select(props) {return <FieldControl {...props} kind="select"/>;}
export function SegmentedTabs({value,onChange,options,label,disabled=false,className=''}) {
  // Grupo de botões, sem fingir tablist sem painéis/roving tabindex.
  return <div className={`ds-segmented ${className}`} role="group" aria-label={label}>{options.map(([id,name,optionDisabled=false])=><Button key={id} variant="ghost" className={value===id?'active':''} disabled={disabled||optionDisabled} aria-pressed={value===id} onClick={()=>onChange(id)}>{name}</Button>)}</div>;
}
export function Accordion({title,children,className='',...props}) {
  return <details {...props} className={`ds-accordion ${className}`}><summary>{title}</summary><div>{children}</div></details>;
}
export function LoadingState({children='Carregando…',className='',skeleton=false,...props}) {
  return <div {...props} className={`ds-loading ${skeleton?'ds-loading-skeleton':''} ${className}`} role="status" aria-live="polite" aria-atomic="true"><span className="ds-loading-label"><span className="ds-spinner" aria-hidden="true"/>{children}</span>{skeleton&&<div className="ds-skeleton" aria-hidden="true"><span/><span/><span/></div>}</div>;
}
export function Feedback({tone='info',children,className='',...props}) {
  return <div role={tone==='danger'?'alert':'status'} {...props} className={`ds-feedback ds-feedback-${tone} ${className}`}>{children}</div>;
}
