/* Native MathML with exact LaTeX annotations. No external rendering dependency. */
(function(root){
const row=(...x)=>'<mrow>'+x.join('')+'</mrow>',i=x=>'<mi>'+x+'</mi>',n=x=>'<mn>'+x+'</mn>',o=x=>'<mo>'+x+'</mo>',frac=(a,b)=>'<mfrac>'+a+b+'</mfrac>',sub=(a,b)=>'<msub>'+a+b+'</msub>',sup=(a,b)=>'<msup>'+a+b+'</msup>',sqrt=x=>'<msqrt>'+x+'</msqrt>',par=(...x)=>row(o('('),...x,o(')')),abs=x=>row(o('|'),x,o('|'));
const VN=sub(i('v'),i('f')),VR=sub(i('v'),i('r')),TF=sub(i('t'),i('f')),TR=sub(i('t'),i('r')),RHO=sub(i('ρ'),'<mtext>oil</mtext>'),RA=sub(i('ρ'),'<mtext>air</mtext>'),DR=row(o('Δ'),i('ρ')),A=i('a'),P=i('P'),B=i('b'),L=i('L'),D=i('d'),V=i('V'),Z=i('ζ'),Q=i('q'),G=i('g'),ETA=i('η'),F=sub(i('C'),i('c')),PI=i('π'),W=sub(i('W'),'<mtext>eff</mtext>');
const I=x=>sup(x,n('2')),F3=sup(A,n('3'));
const formulas={
 field:[String.raw`E=\frac{V}{d}`,row(i('E'),o('='),frac(V,D))],
 buoyancy:[String.raw`W_{\mathrm{eff}}=\frac{4}{3}\pi a^3(\rho_{\mathrm{oil}}-\rho_{\mathrm{air}})g`,row(W,o('='),frac(n('4'),n('3')),PI,F3,par(RHO,o('−'),RA),G)],
 drag:[String.raw`C_c=1+\frac{b}{Pa},\qquad \zeta=\frac{6\pi\eta a}{C_c}`,row(F,o('='),n('1'),o('+'),frac(B,row(P,A)),o(','),'<mspace width="1em"/>',Z,o('='),frac(row(n('6'),PI,ETA,A),F))],
 fall:[String.raw`v_f=\frac{L}{t_f},\quad W_{\mathrm{eff}}=\zeta v_f`,row(VN,o('='),frac(L,TF),o(','),'<mspace width=".7em"/>',W,o('='),Z,VN)],
 radius:[String.raw`a=\frac{\sqrt{(b/P)^2+\frac{18\eta v_f}{\Delta\rho g}}-b/P}{2}`,row(A,o('='),frac(row(sqrt(row(I(par(frac(B,P))),o('+'),frac(row(n('18'),ETA,VN),row(DR,G)))),o('−'),frac(B,P)),n('2')))],
 rise:[String.raw`v_r=\frac{L}{t_r},\quad |q|\frac{|V|}{d}=W_{\mathrm{eff}}+\zeta v_r`,row(VR,o('='),frac(L,TR),o(','),'<mspace width=".6em"/>',abs(Q),frac(abs(V),D),o('='),W,o('+'),Z,VR)],
 charge:[String.raw`\boxed{|q|=\frac{6\pi\eta a d}{C_c|V|}(v_f+v_r)}`,row(abs(Q),o('='),frac(row(n('6'),PI,ETA,A,D),row(F,abs(V))),par(VN,o('+'),VR))],
 balance:[String.raw`|q|=\frac{W_{\mathrm{eff}}d}{|V_{\mathrm{bal}}|}`,row(abs(Q),o('='),frac(row(W,D),abs(sub(V,'<mtext>bal</mtext>'))))],
 diffusion:[String.raw`D_B=\frac{k_B T}{\zeta},\qquad \sigma_y=\sqrt{2D_B\Delta t}`,row(sub(i('D'),i('B')),o('='),frac(row(sub(i('k'),i('B')),i('T')),Z),o(','),'<mspace width=".7em"/>',sub(i('σ'),i('y')),o('='),sqrt(row(n('2'),sub(i('D'),i('B')),o('Δ'),i('t'))))],
 quant:[String.raw`|q_i|\approx n_i e,\quad \hat e=\frac{\sum_i n_i|q_i|}{\sum_i n_i^2}`,row(abs(sub(Q,i('i'))),o('≈'),sub(i('n'),i('i')),i('e'),o(','),'<mspace width=".7em"/>','<mover><mi>e</mi><mo>^</mo></mover>',o('='),frac(row('<munder><mo>∑</mo><mi>i</mi></munder>',sub(i('n'),i('i')),abs(sub(Q,i('i')))),row('<munder><mo>∑</mo><mi>i</mi></munder>',I(sub(i('n'),i('i'))))))],
 unc:[String.raw`\sigma_q^2\simeq\sum_j\left(\frac{\partial q}{\partial x_j}\right)^2\sigma_{x_j}^2`,row(I(sub(i('σ'),Q)),o('≈'),'<munder><mo>∑</mo><mi>j</mi></munder>',I(par(frac(row(o('∂'),Q),row(o('∂'),sub(i('x'),i('j')))))),I(sub(i('σ'),sub(i('x'),i('j')))))],
 mass:[String.raw`m_e=\frac{e}{|e/m_e|}`,row(sub(i('m'),i('e')),o('='),frac(i('e'),abs(frac(i('e'),sub(i('m'),i('e'))))))],
};
const escape=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
function markup(key){let [tex,xml]=formulas[key];return '<math xmlns="http://www.w3.org/1998/Math/MathML" display="block"><semantics>'+xml+'<annotation encoding="application/x-tex">'+escape(tex)+'</annotation></semantics></math>'}
root.LabMath={formulas,markup};
})(typeof globalThis!=='undefined'?globalThis:this);
