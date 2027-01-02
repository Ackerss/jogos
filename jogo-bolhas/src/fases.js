// As cinco fases. Pesos = com que frequência cada bolha aparece.
export const NOMES = { pato: 'Pato', sapo: 'Sapo', porco: 'Porquinho', vaca: 'Vaquinha', gato: 'Gato', pinguim: 'Pinguim', elefante: 'Elefante', macaco: 'Macaco', coelho: 'Coelho', dino: 'Dinossauro', polvo: 'Polvo', galinha: 'Galinha', leao: 'Leão', unicornio: 'Unicórnio', et: 'ET' };
export const FASES = [
  { id: 'quintal', nome: 'O Quintal', fundo: 'quintal', musica: 'quintal', chefe: 'vaca', bichos: ['galinha', 'porco', 'pato', 'gato', 'vaca', 'coelho'], pesos: { bicho: 70, estrela: 20, pum: 10 }, vel: .95, g: 15, chao: 8.72 },
  { id: 'banheiro', nome: 'A Banheira', fundo: 'banheiro', musica: 'banho', chefe: 'sapo', bichos: ['sapo', 'pato', 'porco', 'elefante', 'macaco'], pesos: { bicho: 52, estrela: 14, meleca: 24, pum: 6, coracao: 6 }, vel: 1, g: 15, chao: 8.6, chefeTipo: 'meleca' },
  { id: 'piscina', nome: 'A Piscina', fundo: 'piscina', musica: 'festa', chefe: 'polvo', bichos: ['polvo', 'pato', 'pinguim', 'dino', 'sapo', 'leao'], pesos: { bicho: 42, fujona: 22, estrela: 12, magica: 7, pum: 8, coracao: 7 }, vel: 1.08, g: 9, chao: 8.5, agua: true },
  { id: 'neve', nome: 'A Neve', fundo: 'neve', musica: 'gelo', chefe: 'pinguim', bichos: ['pinguim', 'coelho', 'elefante', 'leao', 'gato', 'galinha'], pesos: { bicho: 28, gelo: 38, estrela: 12, fujona: 8, magica: 6, coracao: 7 }, vel: 1.02, g: 15, chao: 8.65 },
  { id: 'espaco', nome: 'O Espaço', fundo: 'espaco', musica: 'lua', chefe: 'et', bichos: ['et', 'unicornio', 'dino', 'macaco', 'vaca', 'et', 'unicornio'], pesos: { bicho: 38, fujona: 12, estrela: 16, meleca: 9, pum: 9, magica: 8, coracao: 8 }, vel: .9, g: 2.2, chao: 8.55 }
];
