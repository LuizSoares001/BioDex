# Guia ilustrado do BioDex 0.2.1

[Abrir o guia em PDF](guia.pdf)

A primeira edição documenta o percurso da carta 037, dos filtros ao álbum da turma, e mostra como a interface trata uma foto dentro e fora do catálogo. As sugestões de identificação nas capturas são simuladas.

## Editar e compilar

O arquivo [guia.tex](guia.tex) é a entrada do projeto. Com pdfLaTeX instalado (TeX Live ou MiKTeX), execute nesta pasta:

```sh
pdflatex -interaction=nonstopmode -halt-on-error guia.tex
pdflatex -interaction=nonstopmode -halt-on-error guia.tex
```

Para editar no Overleaf, importe o arquivo `guia.tex` e a pasta `figuras/`, preservando os nomes, e selecione pdfLaTeX. Os [créditos das fotografias](figuras/CREDITOS.txt) acompanham os arquivos de imagem. O [roteiro do tutorial](../tutorial-android-v1.md) descreve a execução no aparelho e no navegador.
