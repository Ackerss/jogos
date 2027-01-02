// Janela entre comentários e limite de repetições por tema, por corrida.
export class Ritmo {
  constructor() { this.limpa(); }
  limpa() { this.temas = new Map(); this.ultima = this.dica = -Infinity; }
  permite(k, t) {
    if (/^(tres|dois|um|vai|medalha[123]|fim_tudo|perdi|voltou|perto|dupla|oi|levanta|escolhe|trocou|(?:vale|praia|neve|canion|cidade|espaco)[12])$/.test(k)) return true;
    if (/^(vejo|derrapa|recupera|bicho_pulo|bicho_ok|troca|proxima|chegada|mundo_novo)$/.test(k)) return false;
    const guia = /^(esquerda|direita|baixo|buzina_dica|voar|bicho_.*)$/.test(k);
    const tema = /^(esquerda|direita)$/.test(k) ? 'curva' :
      /^(bicho_|buzina)/.test(k) ? 'buzina' : k.replace(/_\d+$/, '');
    if (t - (this.temas.get(tema) ?? -Infinity) < (tema === 'curva' ? 17000 : 36000)) return false;
    if (t - this.ultima < (guia ? 4800 : 10500) || (!guia && t - this.dica < 8000)) return false;
    this.temas.set(tema,t); this.ultima = t; if (guia) this.dica = t;
    return true;
  }
}
