# Clasificación de ciclos en Cursada

El creador pidió agrupar los parásitos por ciclo monoxeno, heteroxeno y autoheteroxeno, con una descripción junto a las fichas y un repaso de las dificultades. La entrada está en la portada del juego y en **Personajes → Ciclos**. Cada ficha de la cursada que tiene clasificación muestra también su tipo.

La lista cubre los protozoos y helmintos de la cursada, además de especies extra del catálogo. Las amebas de vida libre van en un grupo propio; los vectores no se clasifican como si fueran los parásitos que transmiten. Cada entrada distingue el recorrido, los hospedadores y su fuente. El material base de la cursada es GP Cursada, pp. 226–246, 247–266 y 267–288; las fichas adicionales enlazan a CDC DPDx.

Se muestra el ciclo habitual, con excepciones explícitas: Hymenolepis nana puede tener ciclo directo o usar un intermediario facultativo; Strongyloides es monoxeno aunque tenga autoinfección y generación de vida libre. El ciclo habitual de Taenia solium y Toxoplasma gondii es heteroxeno; algunas clasificaciones también describen autoheteroxenia facultativa en situaciones concretas. La práctica acepta las dos respuestas cuando corresponde y da el matiz. Trichinella spiralis se presenta como autoheteroxena: adultos y larvas en el mismo hospedador y transmisión al siguiente por ingestión de carne.

La práctica es continua y registra únicamente las respuestas elegidas allí. Un fallo se intercala después de hasta dos preguntas, si hay otras disponibles, y queda pendiente hasta acertar. La cola y las dificultades se guardan solamente en el navegador y no alteran mapas, progreso, Memoria ni Olvidos. No se incluyen conversaciones personales en el repositorio.

## Fuentes de excepciones

- GP Cursada y Study.Orimed, Parásitos intestinales y tisulares: tipos de ciclo de las especies de cursada.
- CDC DPDx: [Hymenolepiasis](https://www.cdc.gov/dpdx/hymenolepiasis/), [Trichinellosis](https://www.cdc.gov/dpdx/trichinellosis/) y [Cysticercosis](https://www.cdc.gov/dpdx/cysticercosis/).
- Universidad Nacional del Sur, *Parasitosis regionales*, capítulo de generalidades: autoheteroxenia facultativa y monoxenia secundaria de H. nana.

## Verificación

La cobertura de especies, las respuestas facultativas y el reingreso de un error tras la recarga se prueban en `tests/mapa-ciclos-parasitos.test.mjs`. El contenido público no incorpora el archivo privado de dudas de una sesión.
