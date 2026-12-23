# ASHBREAK

FPS original de navegador com clima pós-apocalíptico: partidas em equipe com bots, zonas para dominar e rodadas táticas sem renascer. Mapas, personagens, sons e trilha foram criados para este jogo. As armas, as texturas e parte dos objetos usam modelos e fotos de licença livre, listados em [Créditos](#créditos).

**Jogar:** <https://alexandrembueno.github.io/ashbreak/> (Chrome ou Edge no computador)

## Rodar

Precisa de Node.js e de um navegador com WebGL 2. Não há etapa de instalação nem de build.

```bash
node server.js
```

Depois abra <http://localhost:5188>.

## O que tem

- **6 mapas:** Viaduto 13 (avenida pós-apocalíptica), Vila Candeia (vila abandonada), Cargueiro Albatroz (navio no mar), Forte Areal (fortaleza no deserto), Embaixada 47 (casa de dois andares, cômodo por cômodo) e Estação Meridiano (metrô com vagões abertos)
- **5 modos:** mata-mata em equipe, dominação (zonas A, B e C), eliminação tática (rodadas sem renascer), você contra 5 e todos contra todos, com 4 dificuldades
- **Hora e clima por mapa:** amanhecer, dia, entardecer ou noite, combinados com limpo, nublado, neblina densa, chuva, tempestade, tempestade de areia, cinzas ou neve. O som do ambiente acompanha o clima
- **11 armas** com modelos e mecânica de armas reais, cada uma com mira, carregador, ponta do cano e empunhadura trocáveis
- **7 equipamentos:** fragmentação, incendiária, mina de proximidade, pulso, fumaça, sensor e estimulante
- **Arsenal durante a partida:** tecla B ou menu de pausa
- **10 personagens, cada um com sua classe:** Lobo (assalto), Nevasca (atirador de precisão), Onça (batedor), Miragem (médico), Vetor (engenheiro), Vulto (infiltrador), Titã (sentinela), Enxofre (suporte), Carcará (caçador) e Maré (fuzileiro naval)
- **45 acabamentos em 5 classes**, para armas e para o corpo inteiro: cores sólidas, camufladas, metálicas, épicas e lendárias
- **Movimento:** inércia, pulo de altura variável, travessia de janelas e muretas, escalada, deslize, mergulho e disparada
- **Corpos físicos:** esqueleto de 56 ossos com dedos, mãos presas aos pontos certos da arma, ragdoll com colisão, pés presos ao chão e reação ao tiro
- **Luz e materiais:** texturas de fotos reais, sujeira e desgaste nas quinas e luz indireta calculada para cada mapa
- **Som:** disparos, impactos e passos sintetizados amostra por amostra, com eco e distância, e trilha tensa que cresce com o combate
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
| Inclinar para a esquerda / direita, mirando | Q / E |
| Equipamento letal / tático | G / F |
| Arsenal durante a partida | B |
| Trocar arma | 1, 2 ou roda |
| Recompensas | 3, 4, 5 |
| Inspecionar / placar | I / Tab |
| Pausa e voltar das opções | Esc |

## Refazer corpos e empunhaduras

Só é preciso para mudar o formato dos personagens ou das armas. Rode `npm install` uma vez e depois:

```bash
node tools/esculpir.mjs
node tools/pegar.mjs
```

O primeiro esculpe os corpos em `assets/corpo/`. O segundo calcula onde cada dedo toca em cada arma.

`tools/pecas.mjs` junta e simplifica os objetos 3D em `assets/real/obj/`.

## Publicação

Cada envio para `main` publica o jogo no GitHub Pages por `.github/workflows/pages.yml`.

## Créditos

Todos os modelos foram separados em peças, simplificados e tiveram o acabamento alterado para o jogo.

| Item | Autoria | Licença |
|---|---|---|
| Fuzil M4 | [M4A1](https://sketchfab.com/3d-models/m4a1-33107f38b23c45cc8103768c0e961cdf), de TORI106 | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) (modificado) |
| Fuzil AK | [AKM](https://opengameart.org/content/akm), de LonesomeDucky | CC0 |
| Submetralhadora e escopeta | Rajil Jose Macatangay, [3D Model Haven](https://archive.org/details/gun_models.7z) | CC0 |
| Pistola e rifle de precisão | Mateusz Sadek, [Poly Haven](https://polyhaven.com) | CC0 |
| Texturas, objetos e céus | [Poly Haven](https://polyhaven.com) | CC0 |
| Motor 3D | [Three.js](https://threejs.org) | MIT, em `vendor/THREE_LICENSE` |
