# ⚡ CURTO-CIRCUITO

FPS original de navegador com clima pós-apocalíptico: você contra 5 bots que não param de renascer. Mapas, armas, personagens, sons e trilha foram criados do zero para este jogo.

## Rodar

Precisa de Node.js e de um navegador com WebGL 2. Não há etapa de instalação nem de build.

```bash
node server.js
```

Depois abra <http://localhost:5188>.

## O que tem

- **4 mapas:** Viaduto 13 (avenida pós-apocalíptica), Vila Candeia (vila abandonada à noite), Cargueiro Albatroz (tempestade no mar) e Estufa Boreal (estação no Ártico)
- **6 armas**, 15 acabamentos (7 animados) e 6 sobreviventes
- **Som:** disparos, impactos e passos sintetizados amostra por amostra, com eco e distância, e trilha tensa que cresce com o combate
- **Modos:** você contra 5 e todos contra todos, com 4 dificuldades
- **Recompensas de sequência:** Radar (3), Bombardeio (5) e Adrenalina (8)
- **Opções:** gráficos, som, mouse e teclas remapeáveis

## Controles padrão

| Ação | Tecla |
|---|---|
| Andar / correr | WASD / Shift |
| Atirar / mirar | Botão esquerdo / direito |
| Pular / agachar / deitar | Espaço / C / Z |
| Deslizar | C enquanto corre |
| Recarregar / golpe | R / V |
| Granada letal / tática | G / Q |
| Trocar arma | 1, 2 ou roda |
| Recompensas | 3, 4, 5 |
| Inspecionar / placar / pausa | I / Tab / Esc |

Usa [Three.js](https://threejs.org) (licença MIT, em `vendor/THREE_LICENSE`).
