# GRIDFALL

FPS original de navegador com clima pós-apocalíptico: você contra 5 bots que não param de renascer. Mapas, armas, personagens, sons e trilha foram criados do zero para este jogo.

## Rodar

Precisa de Node.js e de um navegador com WebGL 2. Não há etapa de instalação nem de build.

```bash
node server.js
```

Depois abra <http://localhost:5188>.

## O que tem

- **4 mapas:** Viaduto 13 (avenida pós-apocalíptica), Vila Candeia (vila abandonada à noite), Cargueiro Albatroz (tempestade no mar) e Estufa Boreal (estação no Ártico)
- **Hora e clima por mapa:** amanhecer, dia, entardecer ou noite, combinados com limpo, nublado, neblina densa, chuva, tempestade, cinzas ou neve
- **7 armas** com mecânica de armas reais (carabina 5.56, fuzil 7.62, submetralhadora, escopeta, precisão, metralhadora leve e pistola), cada uma com empunhadura e recarga próprias
- **8 personagens esculpidos:** Lobo (comando urbano), Nevasca (neve), Onça (selva), Miragem (deserto), Vetor (futurista), Vulto (espectral), Titã (blindado) e Enxofre (tóxico)
- **35 acabamentos em 4 classes**, para armas e para o corpo inteiro: cores sólidas, camufladas, metálicas e épicas
- **Movimento:** inércia, pulo de altura variável, travessia de janelas e muretas, escalada, deslize, mergulho e disparada
- **Corpos físicos:** esqueleto de 56 ossos com dedos, mãos presas aos pontos certos da arma, ragdoll com colisão, pés presos ao chão e reação ao tiro
- **Som:** disparos, impactos e passos sintetizados amostra por amostra, com eco e distância, e trilha tensa que cresce com o combate
- **Modos:** você contra 5 e todos contra todos, com 4 dificuldades
- **Recompensas de sequência:** Radar (3), Bombardeio (5) e Adrenalina (8)
- **Opções:** gráficos, som, mouse e teclas remapeáveis

## Controles padrão

| Ação | Tecla |
|---|---|
| Andar / correr | WASD / Shift |
| Atirar / mirar | Botão esquerdo / direito |
| Pular ou escalar / agachar / deitar | Espaço / C / Z |
| Disparada / mergulho | Shift duas vezes / Z enquanto corre |
| Deslizar | C enquanto corre |
| Recarregar / golpe | R / V |
| Granada letal / tática | G / Q |
| Trocar arma | 1, 2 ou roda |
| Recompensas | 3, 4, 5 |
| Inspecionar / placar / pausa | I / Tab / Esc |

## Refazer corpos e empunhaduras

Só é preciso para mudar o formato dos personagens ou das armas. Rode `npm install` uma vez e depois:

```bash
node tools/esculpir.mjs
node tools/pegar.mjs
```

O primeiro esculpe os corpos em `assets/corpo/`. O segundo calcula onde cada dedo toca em cada arma.

Usa [Three.js](https://threejs.org) (licença MIT, em `vendor/THREE_LICENSE`).
