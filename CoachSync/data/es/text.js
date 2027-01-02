// CoachSync のスペイン語のドリル図鑑・見本の文（CS_TEXT.es）。形は app.js の CS_TEXT.ja と同じ。
// langs.js の es の行の text: 'CS_TEXT_ES' から読む。スペイン語の文はネイティブ未確認（DUGOUTTOOLS.md §2）。
// 書き方：BaseballDecode/GLOSSARY.md にそろえる（es-419、tú、男女どちらにも読める書き方、引用符は “ ”、¿? ¡!）。
// {x}・{label} は app.js が値を入れる所なので、名前を変えない。
// 球数・本数・距離・秒などの数は、日本語の文と同じにする（テストで確かめる）。
// 「高学年向け」は年齢で書く（I18N.md 決定2：9〜12歳＝[9 años o más]）。
window.CS_TEXT_ES = {
  categories: { fielding: 'Defensa', batting: 'Bateo', throwing: 'Tirar y atrapar', running: 'Corrido de bases y reacción', battery: 'Batería' },
  areas: {
    infield_diamond: 'Cuadro (lado izquierdo y centro)',
    first_base_area: 'Terreno de foul, lado de primera',
    third_base_area: 'Terreno de foul, lado de tercera',
    outfield_left: 'Jardines (jardín izquierdo)',
    outfield_right: 'Jardines (jardín derecho)',
    backstop_net: 'Frente al backstop (bateo en tee)'
  },
  stationLabels: ['Grupo A', 'Grupo B', 'Grupo C', 'Grupo D'],
  stationName: 'Estación {x}',
  coaches: ['Coach García', 'Coach Rodríguez', 'Coach Martínez', 'Coach López'],
  coachFallback: 'Coach de {label}',
  posGroups: { battery: 'Grupo batería', infield: 'Grupo cuadro', outfield: 'Grupo jardines', batting: 'Grupo bateo', first: 'Grupo 1' },
  levelGroups: ['Avanzado', 'Intermedio', 'Principiante', 'Primera vez'],
  members: {
    three: 'Grupo A (4): Mateo, Santiago, Valentina, Diego\nGrupo B (4): Sofía, Lucas, Camila, Daniel\nGrupo C (4): Emiliano, Isabella, Gabriel, Andrés',
    two: 'Grupo A (4): Mateo, Santiago, Valentina, Diego\nGrupo B (4): Sofía, Lucas, Camila, Daniel',
    position: 'Grupo batería (3): Mateo, Santiago, Valentina\nGrupo cuadro (5): Diego, Sofía, Lucas, Camila, Daniel\nGrupo jardines (4): Emiliano, Isabella, Gabriel, Andrés'
  },
  themes: {
    speed: 'Jugadas limpias a velocidad de juego (atrapa y pasa la bola rápido, a ritmo de 1-2)',
    firstStep: 'Un primer paso más rápido y comunicación clara con tus compañeros',
    attack: 'Primer paso rápido hacia la bola, y bloquea delante del cuerpo la que no puedas atrapar (juega con decisión)',
    lowgrade: 'Elige un punto de buena técnica y anímense en voz alta cuando lo logren',
    rain: 'Cuida dónde pisas y no te excedas (sin barridas ni tiros fuertes)',
    batting: 'Batea fuerte hacia el centro (dirige los batazos a la red o lejos de las personas)'
  },
  flow: { warmup: 'Calentamiento', catch: 'Pases de calentamiento', cooldown: 'Enfriamiento', baserun: 'Corrido de bases', groundPrep: 'Arreglo del terreno' },
  samples: {
    standard: { name: 'Práctica de siempre (estándar)', desc: '3 grupos rotan por defensa, bateo y corrido de bases. Se abre con la forma actual' },
    lowgrade: { name: '6 a 8 años', desc: 'Sobre todo el Paso 1, 10 minutos por rotación, ejercicios con pocos tiros' },
    small: { name: 'Equipo pequeño', desc: '2 grupos, 30 minutos de defensa y 30 de bateo. Haz una pausa para tomar agua a mitad, y fija las repeticiones por jugador (por ejemplo, 10 rodados, 10 swings) antes de cambiar' },
    rain: { name: 'Después de la lluvia', desc: 'Primero el arreglo del terreno. Sin barridas ni tiros fuertes' },
    defense: { name: 'Día de defensa', desc: 'Solo defensa, por posición (batería, cuadro, jardines). Pon un ejercicio sin tiros entre los ejercicios con tiros, y fija antes cuántos tiros hace cada jugador' },
    batting: { name: 'Día de bateo', desc: 'Sobre todo tee y toques de bola. Fija las repeticiones por jugador (por ejemplo, series de 10) antes de cambiar, y cuidado con hacia dónde van los batazos' }
  },
  drills: {
    grounder_transfer: {
      name: 'Rodados y transferencia (repeticiones a distancia corta)',
      skillFocus: 'Postura para fildear y transferencia rápida',
      steps: {
        1: {
          label: 'Paso 1 Base: ponte de frente y atrapa a la altura del ombligo',
          coachFocus: 'Ponte de frente a la bola, baja el guante hasta el suelo y fildea delante del ombligo',
          coachNg: 'Quedarse de pie y estirar solo las manos / levantar la cabeza cuando llega la bola',
          buddyWatch: 'Quienes esperan en la fila miran: “¿Fildeó delante del ombligo?”',
          buddyVoice: '“¡Bien abajo!” “¡Justo en el ombligo!”'
        },
        2: {
          label: 'Paso 2 Ritmo: transferencia a ritmo de “1-2”',
          coachFocus: 'Después de atrapar, pasa la bola rápido a la mano de tirar a ritmo de “1-2” y arma la posición de tirar',
          coachNg: 'Quedarse quieto después de atrapar / la mano de tirar (la derecha si tiras con la derecha) lejos del guante',
          buddyWatch: 'Quien sigue en la fila mira: “¿La mano de tirar va a la bola justo después de atrapar?”',
          buddyVoice: '“¡Transferencia rápida!” “¡Buen ritmo 1-2!”'
        },
        3: {
          label: 'Paso 3 Juego: fildea a ambos lados y da el paso hacia primera',
          coachFocus: 'Después de fildear una bola a cualquier lado, toma impulso hacia primera con pie derecho → pie izquierdo (si tiras con la derecha)',
          coachNg: 'Irse de lado sin equilibrio y tirar solo con el brazo',
          buddyWatch: 'Quien observa revisa: “¿Después de atrapar, dio el paso hacia primera?”',
          buddyVoice: '“¡Buenos pies!” “¡Pasos perfectos!”'
        }
      }
    },
    fly_ball_dropstep: {
      name: 'Elevados (paso de caída, ir hacia atrás)',
      skillFocus: 'Leer la bola y correr hacia atrás de lado',
      steps: {
        1: {
          label: 'Paso 1 Base: arranca de lado y atrapa con las dos manos',
          coachFocus: 'Con la señal, gira de lado, llega antes al lugar y atrapa con las dos manos un poco delante de la frente',
          coachNg: 'Ir hacia atrás de espaldas mirando al frente (se cae o calcula mal la bola)',
          buddyWatch: 'El compañero mira: “¿Giró de lado justo al arrancar?”',
          buddyVoice: '“¡Giro rápido!” “¡Con dos manos, buena atrapada!”'
        },
        2: {
          label: 'Paso 2 Ritmo: corre hacia atrás, para en el lugar y atrapa',
          coachFocus: 'Corre hacia atrás como si la bola pasara por encima de tu cabeza, mantén la vista firme y para en el lugar antes de atrapar',
          coachNg: 'Intentar atrapar corriendo y la bola pasa por encima del guante',
          buddyWatch: 'Quien observa revisa: “¿Tenía los pies firmes y la vista quieta al atrapar?”',
          buddyVoice: '“¡Bien hacia atrás!” “¡Llegaste antes!”'
        },
        3: {
          label: 'Paso 3 Juego: canta, atrapa y devuelve la bola al cuadro',
          coachFocus: 'Canta “¡Mía!” fuerte antes de atrapar y da el paso hacia el cuadro enseguida',
          coachNg: 'Atrapar sin cantar / tardar en armar la posición de tirar después de atrapar',
          buddyWatch: 'Quien sigue en la fila mira: “¿Cantó claro antes de atrapar?”',
          buddyVoice: '“¡Buen canto!” “¡Fuerte y claro!”'
        }
      }
    },
    relay_play: {
      name: 'Tiro de relevo (grupos de 3, trabajo con el cortador)',
      skillFocus: 'Posición de lado para recibir y una línea recta de tiro',
      steps: {
        1: {
          label: 'Paso 1 Base: pide con las manos arriba y ponte de lado antes de atrapar',
          coachFocus: 'El cortador se pone en línea entre quien tira y el objetivo, mira a quien tira y pide la bola con las dos manos por encima de la cabeza. Justo antes de atrapar, ábrete hacia el lado del guante y ponte de lado',
          coachNg: 'Seguir de frente hasta atrapar, sin ponerse de lado (el tiro a la siguiente base tarda más)',
          buddyWatch: 'Los tres revisan juntos: “¿Estamos en línea recta?”',
          buddyVoice: '“¡Línea recta!” “¡Veo tus manos!”'
        },
        2: {
          label: 'Paso 2 Ritmo: atrapa del lado del guante y tira sin parar',
          coachFocus: 'El cortador atrapa del lado del guante (el lado izquierdo si tira con la derecha) y pasa directo al tiro a la siguiente base',
          coachNg: 'Atrapar delante del cuerpo y que los pies se detengan',
          buddyWatch: 'Quien tira revisa: “¿Le di al hombro del lado del guante del cortador (el izquierdo si tira con la derecha)?”',
          buddyVoice: '“¡Justo del lado del guante!” “¡Giro rápido!”'
        },
        3: {
          label: 'Paso 3 Juego: muévete con el canto “¡Corta!” o “¡Déjala pasar!”',
          coachFocus: 'Quien recibe al final (receptor o jugador de cuadro) canta “¡Corta!” o “¡Déjala pasar!”',
          coachNg: 'Nadie canta después del tiro y el cortador duda',
          buddyWatch: 'Todos revisan: “¿Se cantó la siguiente jugada mientras la bola iba en el aire?”',
          buddyVoice: '“¡Buen canto!” “¡Nos conectamos con la voz!”'
        }
      }
    },
    tee_batting_center: {
      name: 'Bateo en tee (hacia el centro, gira sobre la pierna de atrás)',
      skillFocus: 'Swing nivelado y girar sobre un eje firme',
      steps: {
        1: {
          label: 'Paso 1 Base: cabeza quieta, batea hacia el centro',
          coachFocus: 'Sigue mirando el tee 1 segundo después del contacto y conecta una línea fuerte hacia el centro. Batea hacia la red; quien pone la bola se aleja fuera del alcance del bate después de ponerla. No pongas a nadie donde van los batazos',
          coachNg: 'La cabeza gira hacia el lanzador demasiado pronto en el contacto (sacar la cabeza)',
          buddyWatch: 'El compañero que pone la bola mira: “¿Subió la barbilla en el contacto?”',
          buddyVoice: '“¡La cabeza se quedó abajo!” “¡Qué línea!”'
        },
        2: {
          label: 'Paso 2 Ritmo: carga (“separación”) y paso del peso',
          coachFocus: 'Mientras el pie de adelante da la zancada, deja las manos atrás (separación) para un contacto fuerte',
          coachNg: 'Las manos van hacia adelante junto con el pie de adelante (sin separación)',
          buddyWatch: 'Quien observa revisa: “¿El pie de la zancada y las manos se mueven al mismo tiempo?”',
          buddyVoice: '“¡Buena carga!” “¡Esa bola salió fuerte!”'
        },
        3: {
          label: 'Paso 3 Juego: batea en distintas zonas y alturas',
          coachFocus: 'Mueve el tee (alto, bajo, adentro, afuera) en cada swing y ajusta el punto de contacto hacia adelante o hacia atrás',
          coachNg: 'Forzar jalar la bola en cada lanzamiento con el mismo punto de contacto',
          buddyWatch: 'El compañero que pone la bola cambia la zona y revisa: “¿Hubo un batazo fuerte hacia el lado contrario?”',
          buddyVoice: '“¡Bien la zona!” “¡Fuerte al lado contrario!”'
        }
      }
    },
    continuous_tee: {
      name: 'Toss rápido seguido (trayectoria del swing y resistencia)',
      skillFocus: 'Un swing que aguanta repetición tras repetición, desde la parte de abajo del cuerpo',
      steps: {
        1: {
          label: 'Paso 1 Base: 10 bolas al 70 %, misma trayectoria',
          coachFocus: 'Haz el swing relajado al 70 %, termina completo y vuelve enseguida a la posición de bateo. Quien lanza el toss se pone en diagonal adelante, detrás de una red de protección, y quien batea le pega hacia la red',
          coachNg: 'Tambalearse al terminar / batear solo con los brazos y que el bate se caiga',
          buddyWatch: 'Quien lanza el toss revisa que la persona que batea vuelva a la misma posición antes del siguiente',
          buddyVoice: '“¡Buen ritmo!” “¡3 más, termina el swing!”'
        },
        2: {
          label: 'Paso 2 Ritmo: una bola cada 2 segundos',
          coachFocus: 'Batea 8 seguidas a una bola cada 2 segundos. Aunque te canses, haz el swing girando la cadera',
          coachNg: 'Al final de la serie la cabeza se va hacia adelante y todos los batazos son rodados',
          buddyWatch: 'Quien batea después mira: “¿La cabeza sigue firme al final?” y lo dice en voz alta',
          buddyVoice: '“¡Cabeza quieta!” “¡Las últimas 2, usa la cadera!”'
        },
        3: {
          label: 'Paso 3 Juego: batea toss con cambios de velocidad',
          coachFocus: 'Quien lanza mezcla toss normales con toss lentos y altos; quien batea se queda atrás sobre la pierna de adelante y espera',
          coachNg: 'Irse hacia adelante con los toss lentos',
          buddyWatch: 'Quien lanza revisa: “¿Esperó el toss lento y dejó que llegara?”',
          buddyVoice: '“¡Bien esperado!” “¡Déjala venir, muy bien!”'
        }
      }
    },
    bunt_control: {
      name: 'Posición de toque y colocación (línea de tercera, línea de primera)',
      skillFocus: 'Usar las rodillas como amortiguador y el ángulo del bate',
      steps: {
        1: {
          label: 'Paso 1 Base: bate a la altura de tus ojos, ajusta con las rodillas',
          coachFocus: 'Pon el bate a la altura de tus ojos y ajusta la altura doblando las rodillas, no moviendo las manos. Quien lanza tira suave desde detrás de una red de protección, y no pongas a nadie hacia donde rueda el toque',
          coachNg: 'Bajar el bate y empujar la bola con las manos',
          buddyWatch: 'Quien observa revisa: “¿Ajusta la altura con las rodillas, sin empujar el bate hacia adelante?”',
          buddyVoice: '“¡Buenas rodillas!” “¡La mataste!”'
        },
        2: {
          label: 'Paso 2 Ritmo: cuádrate rápido con el movimiento del lanzador',
          coachFocus: 'Cuando quien lanza levanta la pierna, gira los pies y toma rápido la posición de toque',
          coachNg: 'Apurarse a acomodarse cuando la bola ya viene',
          buddyWatch: 'Quien sigue en la fila mira: “¿Estaba en posición cuando el lanzador levantó la pierna?”',
          buddyVoice: '“¡Listo a tiempo!” “¡Tiempo de sobra!”'
        },
        3: {
          label: 'Paso 3 Juego: toca hacia los conos de las líneas de tercera y primera',
          coachFocus: 'Deja la bola cerca de un cono puesto junto a la línea, con el primer bote en territorio bueno',
          coachNg: 'Tocar demasiado fuerte y directo al lanzador',
          buddyWatch: 'Todos miran: “¿Se quedó junto al cono?” y aplauden cuando pasa',
          buddyVoice: '“¡Colocación perfecta!” “¡Toque de sacrificio perfecto!”'
        }
      }
    },
    quick_throw_accuracy: {
      name: 'Tiros rápidos (precisos al pecho del compañero)',
      skillFocus: 'Tiros con buen giro y transferencia rápida',
      steps: {
        1: {
          label: 'Paso 1 Base: tira al guante a la altura del pecho del compañero',
          coachFocus: 'Desde 10 m, tira con backspin (giro hacia atrás) recto al guante del compañero a la altura del pecho',
          coachNg: 'El codo baja y la bola se desvía / tiros que obligan al compañero a moverse para atrapar',
          buddyWatch: 'Quien recibe pone el guante en el pecho y dice enseguida: “¿Le dio al guante del pecho?”',
          buddyVoice: '“¡Justo al blanco!” “¡Buen giro!”'
        },
        2: {
          label: 'Paso 2 Ritmo: tira antes de 1.5 segundos después de atrapar',
          coachFocus: 'Desde que atrapas, da el paso y tira a la cuenta de “1-2” (hasta 15 tiros por jugador)',
          coachNg: 'Apurarse tanto que el codo baja y el control se pierde',
          buddyWatch: 'Los compañeros revisan entre sí: “¿Aunque se apure, llega al pecho?”',
          buddyVoice: '“¡Rápido y preciso!” “¡Gran control!”'
        },
        3: {
          label: 'Paso 3 Juego: 10 tiros, precisión y tiempo',
          coachFocus: 'Los compañeros hacen 10 tiros y cuentan cuántos llegan al pecho, y el tiempo (sin volver a empezar; hasta 15 tiros por jugador)',
          coachNg: 'Quien recibe intenta atrapar con una mano sin cuidado y se le cae',
          buddyWatch: 'Los compañeros se recuerdan: “Atrapa con las dos manos y tira enseguida”',
          buddyVoice: '“¡Dos manos!” “¡Buen ritmo, 3 más!”'
        }
      }
    },
    lead_steal_reaction: {
      name: 'Despegue, regreso a la base y reacción para arrancar',
      skillFocus: 'Pasar el peso en posición baja y un primer paso rápido',
      steps: {
        1: {
          label: 'Paso 1 Base: despega con 3 pasos laterales y regresa',
          coachFocus: 'Despega con 3 pasos laterales (una primera guía) sin cambiar la altura de la cabeza y, con la señal, regresa rápido a la base de pie (de cabeza solo si tu liga lo permite y el coach lo revisó)',
          coachNg: 'Saltar durante el despegue y que la cabeza suba y baje',
          buddyWatch: 'Quienes esperan miran: “¿La cabeza sube y baja durante el despegue?”',
          buddyVoice: '“¡Bien abajo!” “¡Regreso rápido!”'
        },
        2: {
          label: 'Paso 2 Ritmo: lee al lanzador y arranca',
          coachFocus: 'Mira los hombros del coach (que hace de lanzador): regresa si es un tiro a la base, arranca a segunda si es un lanzamiento',
          coachNg: 'Pararse derecho primero y luego empezar a correr',
          buddyWatch: 'Quien observa revisa: “¿En el primer paso, la cabeza va baja y hacia adelante?”',
          buddyVoice: '“¡Primer paso rápido!” “¡Gran arranque bajo!”'
        },
        3: {
          label: 'Paso 3 Juego: segundo despegue, lee la bola y decide',
          coachFocus: 'Haz el segundo despegue con el lanzamiento: arranca con un rodado, regresa con una línea',
          coachNg: 'Correr sin mirar la bola',
          buddyWatch: 'Quienes esperan hacen de coach de base y cantan “¡Atrás con línea!” o “¡Corre!”',
          buddyVoice: '“¡Buena lectura!” “¡Escuchaste al coach de base!”'
        }
      }
    },
    baserunning_turn: {
      name: 'Corrido de bases (redondear la base, pisar la base)',
      skillFocus: 'Correr sin perder velocidad y cómo pisar la base',
      steps: {
        1: {
          label: 'Paso 1 Base: abre la curva antes y pisa la esquina de adentro',
          coachFocus: 'Empieza a abrir la curva unos 3 pasos antes de la base (una guía; cámbiala según tu velocidad), pisa la esquina de adentro (con el pie izquierdo si puedes) y toma el camino más corto',
          coachNg: 'Correr recto a la base y luego abrirse demasiado',
          buddyWatch: 'Quienes esperan miran: “¿Empezó la curva antes de la base?”',
          buddyVoice: '“¡Vuelta perfecta!” “¡Sin frenar!”'
        },
        2: {
          label: 'Paso 2 Ritmo: pasa corriendo o redondea: reacciona enseguida al canto',
          coachFocus: 'Corre a toda velocidad desde la caja de bateo y reacciona enseguida al canto del coach cerca de la base (pasa corriendo / redondea)',
          coachNg: 'Frenar antes de pisar la base',
          buddyWatch: 'Quienes están del lado de la banca miran: “¿Siguió a toda velocidad hasta pasar la base?”',
          buddyVoice: '“¡A toda velocidad hasta el final!” “¡Buena vuelta!”'
        },
        3: {
          label: 'Paso 3 Juego: dos corredores salen a la vez y se persiguen',
          coachFocus: 'Los corredores salen al mismo tiempo desde primera y tercera y redondean las bases buscando la siguiente',
          coachNg: 'Mirar hacia abajo al pisar la base y perder el equilibrio',
          buddyWatch: 'Todo el equipo aplaude y anima con “¡Buena corrida!” para que se sienta como un juego',
          buddyVoice: '“¡Buena corrida!” “¡Vamos por la siguiente base!”'
        }
      }
    },
    bullpen_pitch: {
      name: 'Bullpen con un número de lanzamientos fijo',
      skillFocus: 'Mantener la misma mecánica durante el número de lanzamientos fijado',
      steps: {
        1: {
          label: 'Paso 1 Base: fija el conteo de lanzamientos y lanza al guante',
          coachFocus: 'Fija el conteo de lanzamientos de cada lanzador antes de empezar, según la edad, lo que lanzó los días anteriores y el próximo juego (por ejemplo, 20 lanzamientos para 9 años o más; no uses el límite del torneo como meta de práctica) y lanza al guante del receptor con la misma mecánica',
          coachNg: 'Lanzar sin contar / forzar el lanzamiento solo con el brazo',
          buddyWatch: 'El siguiente lanzador cuenta en voz alta cada 10 lanzamientos y cuando faltan 5',
          buddyVoice: '“¡Buen lanzamiento!” “¡5 más!”'
        },
        2: {
          label: 'Paso 2 Ritmo: lanza con el mismo ritmo',
          coachFocus: 'Al recibir la bola de vuelta, lanza la siguiente con el mismo ritmo. No pases del conteo de lanzamientos del Paso 1',
          coachNg: 'Apurarse sin pausa entre lanzamientos y que la mecánica se pierda',
          buddyWatch: 'El receptor dice después de cada lanzamiento: “¿Atrapé sin mover el guante?”',
          buddyVoice: '“¡Buen ritmo!” “¡La misma mecánica!”'
        },
        3: {
          label: 'Paso 3 Juego: lanza con un conteo fijado',
          coachFocus: 'El receptor canta un conteo (por ejemplo, 1 bola y 2 strikes) antes de cada lanzamiento. No pases del conteo de lanzamientos del Paso 1',
          coachNg: 'Después de unas bolas, apuntar la bola y aflojar el brazo',
          buddyWatch: 'El siguiente lanzador hace de umpire y canta bola o strike en voz alta',
          buddyVoice: '“¡Strike!” “¡Buena ubicación!”'
        }
      }
    },
    catcher_blocking: {
      name: 'Recepción y bloqueo del receptor',
      skillFocus: 'La posición del guante y detener con el cuerpo las bolas que botan en la tierra',
      steps: {
        1: {
          label: 'Paso 1 Base: posición baja, atrapa y deja el guante quieto',
          coachFocus: 'Con todo el equipo puesto (careta, casco, peto, espinilleras y protector), ponte bajo y atrapa bolas lanzadas de cerca sin mover el guante (déjalo quieto 1 segundo después de atrapar)',
          coachNg: 'El guante se va hacia abajo o hacia afuera al atrapar',
          buddyWatch: 'Quien lanza mira: “¿El guante se queda quieto después de atrapar?”',
          buddyVoice: '“¡Bien quieto!” “¡Gran posición!”'
        },
        2: {
          label: 'Paso 2 Ritmo: bloquea con el cuerpo las bolas que botan en la tierra',
          coachFocus: 'Con bolas blandas que botan, lanzadas de cerca, mete la barbilla, curva la espalda, baja las rodillas al suelo, tapa con el guante el hueco entre las rodillas, bloquea delante del cuerpo y deja la bola enfrente',
          coachNg: 'Estirar solo el guante y que la bola pase',
          buddyWatch: 'Quienes esperan miran: “¿La bola cayó delante del cuerpo?”',
          buddyVoice: '“¡Buena parada!” “¡La dejaste enfrente!”'
        },
        3: {
          label: 'Paso 3 Juego: bloquea bolas que botan a los lados',
          coachFocus: 'Con bolas que botan a cualquier lado, sal en diagonal, gira todo el cuerpo para quedar de frente y deja la bola enfrente',
          coachNg: 'Bloquear todavía de lado y que la bola rebote hacia un costado',
          buddyWatch: 'Quien lanza mira: “¿Después del bloqueo, recogió la bola enseguida?”',
          buddyVoice: '“¡Buen bloqueo!” “¡La recogiste rápido!”'
        }
      }
    },
    pitcher_pickoff_fielding: {
      name: 'Pickoff y defensa del lanzador',
      skillFocus: 'Posición de defensa al terminar el lanzamiento y los pies para el tiro de pickoff a primera',
      steps: {
        1: {
          label: 'Paso 1 Base: termina el lanzamiento en posición de defensa',
          coachFocus: 'Haz el movimiento de lanzar sin bola (lanzamientos de sombra) y, justo al terminar, abre los pies y lleva el guante al frente en posición de defensa',
          coachNg: 'Terminar con el cuerpo cayéndose hacia primera y quedarse así',
          buddyWatch: 'El compañero mira: “¿Justo al terminar, el guante está al frente?”',
          buddyVoice: '“¡Buena posición de defensa!” “¡Guante al frente!”'
        },
        2: {
          label: 'Paso 2 Ritmo: tiro de pickoff a primera (pies)',
          coachFocus: 'Desde la posición de set, da el paso hacia primera y haz el tiro de pickoff. Es distancia corta: no hace falta tirar fuerte',
          coachNg: 'Tirar antes de dar el paso hacia primera / tirar girando solo los hombros',
          buddyWatch: 'Quien juega primera mira: “¿El pie dio el paso hacia primera antes del tiro?”',
          buddyVoice: '“¡Buen paso!” “¡Buen pickoff!”'
        },
        3: {
          label: 'Paso 3 Juego: fildea un rodado de regreso y tira a primera',
          coachFocus: 'Fildea un rodado que el coach rueda delante del montículo, da el paso hacia primera y tira. Fija antes cuántas repeticiones hace cada jugador (por ejemplo, 5)',
          coachNg: 'Tirar solo girando el cuerpo, sin dar el paso después de atrapar',
          buddyWatch: 'Quien juega primera le dice: “¿El tiro llegó a mi pecho?”',
          buddyVoice: '“¡Buena defensa!” “¡Justo al pecho!”'
        }
      }
    },
    ball_around_infield: {
      name: 'Bola alrededor del cuadro',
      skillFocus: 'Rapidez de atrapar a tirar y los pies para llegar a la base',
      steps: {
        1: {
          label: 'Paso 1 Base: llega a la base y tira al pecho',
          coachFocus: 'Un jugador en cada base: atrapa con un pie en la base y tira al pecho de quien está en la siguiente base (la distancia corta está bien)',
          coachNg: 'Estirarse por la bola antes de llegar a la base y despegar el pie / tirar sin fuerza en globo',
          buddyWatch: 'Quienes esperan miran: “¿Llegó al pecho de quien recibe?”',
          buddyVoice: '“¡Justo al pecho!” “¡Buen tiro!”'
        },
        2: {
          label: 'Paso 2 Ritmo: cambia de dirección, más rápido',
          coachFocus: 'Con la señal, cambia de dirección (a favor o en contra del reloj) y tira a la cuenta de “1-2” después de atrapar. Toma el tiempo de una vuelta completa',
          coachNg: 'Apurarse y tirar antes de terminar la transferencia, y el tiro se va alto',
          buddyWatch: 'Quienes esperan cantan el tiempo de cada vuelta',
          buddyVoice: '“¡Rápido, 1-2!” “¡Mejor tiempo!”'
        },
        3: {
          label: 'Paso 3 Juego: agrega un toque y una cobertura',
          coachFocus: '[9 años o más] Después de atrapar, haz el movimiento de tocar (como si tocaras a un corredor) antes de tirar a la siguiente base. Después de tirar, ponte detrás de la base a la que tiraste, por si el tiro se escapa',
          coachNg: 'Tirar enseguida sin el movimiento de tocar / quedarse mirando después del tiro',
          buddyWatch: 'Quienes esperan miran: “¿Después del tiro, corrió a cubrir?”',
          buddyVoice: '“¡Buen toque!” “¡Cobertura rápida!”'
        }
      }
    },
    rundown: {
      name: 'Corredor atrapado entre bases (correcorre)',
      skillFocus: 'Perseguir al corredor hacia la base de atrás y sacar el out con pocos tiros',
      steps: {
        1: {
          label: 'Paso 1 Base: muestra la bola y persigue al corredor',
          coachFocus: 'Entre dos bases, lleva la bola alta en la mano de tirar, donde se vea, y persigue fuerte al corredor hacia la base de atrás',
          coachNg: 'Perseguir con la bola en el guante / amagar tiros una y otra vez',
          buddyWatch: 'Quienes esperan miran: “¿El compañero podía ver la bola?”',
          buddyVoice: '“¡Se ve la bola!” “¡Lo perseguiste con todo!”'
        },
        2: {
          label: 'Paso 2 Ritmo: saca el out con 1 tiro',
          coachFocus: 'Tira cuando quien recibe canta “¡Ya!”, y quien recibe toca enseguida. Quien tiró se va detrás de quien recibe. No toques fuerte al corredor',
          coachNg: 'Tirar desde justo detrás del corredor y pegarle / tirar antes del canto',
          buddyWatch: 'Quienes esperan cuentan: “¿Cuántos tiros hicieron falta para el out?”',
          buddyVoice: '“¡Ya!” “¡Out con 1 tiro!”'
        },
        3: {
          label: 'Paso 3 Juego: persigue hacia la base de atrás, out en 2 tiros o menos',
          coachFocus: '[9 años o más] El corredor corre de verdad. Persíguelo hacia la base de atrás y saca el out en 2 tiros o menos. Canta la línea de tiro (adentro / afuera) para que el tiro no cruce al corredor',
          coachNg: 'Tirar de un lado a otro tantas veces que el corredor llega a la siguiente base',
          buddyWatch: 'Quienes esperan cuentan los tiros en voz alta',
          buddyVoice: '“¡Adentro!” “¡Out en 2 tiros!”'
        }
      }
    },
    bunt_defense: {
      name: 'Defensa del toque (lanzador, primera y tercera juntos)',
      skillFocus: 'Decidir con la voz quién fildea y tirar con precisión',
      steps: {
        1: {
          label: 'Paso 1 Base: quien tiene la asignación fildea y tira a primera',
          coachFocus: 'El coach rueda la bola con la mano; el jugador elegido antes (lanzador, primera o tercera) fildea con las dos manos, da el paso hacia primera y tira',
          coachNg: 'Recoger con una mano y que se escape / tirar sin dar el paso',
          buddyWatch: 'Quien cubre primera dice: “¿El tiro llegó a mi pecho?”',
          buddyVoice: '“¡Justo al pecho!” “¡Buena jugada!”'
        },
        2: {
          label: 'Paso 2 Ritmo: canta quién la toma',
          coachFocus: 'Lee hacia dónde rueda la bola: quien fildea canta “¡Mía!” y los demás cantan “¡Primera!” para indicar la base. La segunda base (o el coach si no hay) cubre primera. Si tercera base sale al frente, el campocorto cubre tercera; si el receptor sale, el lanzador (o el coach) cubre home',
          coachNg: 'Dos jugadores van por la misma bola y chocan / fildear sin cantar',
          buddyWatch: 'Quienes esperan miran: “¿Hubo un canto antes de atrapar?”',
          buddyVoice: '“¡Mía!” “¡Primera!”'
        },
        3: {
          label: 'Paso 3 Juego: canta la base a la que se tira',
          coachFocus: '[9 años o más] Pon un corredor en primera (o en primera y segunda). El receptor canta la base, “Primera”, “Segunda” o “Tercera”, y quien fildea tira ahí. Fija antes cuántas repeticiones hace cada jugador (por ejemplo, 5)',
          coachNg: 'Tirar siempre a primera sin escuchar el canto',
          buddyWatch: 'Quienes esperan miran: “¿Tiró a la base que cantó el receptor?”',
          buddyVoice: '“¡Buena decisión!” “¡Tal como se cantó!”'
        }
      }
    },
    cushion_ball: {
      name: 'Bolas que rebotan en la barda y devolverlas',
      skillFocus: 'Llegar adonde la bola rebota en la barda y tirar rápido al cortador',
      steps: {
        1: {
          label: 'Paso 1 Base: llega adonde rebota la bola',
          coachFocus: 'El coach lanza una bola contra la barda (o la red); llega adonde va a rebotar y fildéala delante del cuerpo',
          coachNg: 'Correr hasta la barda y que el rebote pase de largo',
          buddyWatch: 'El compañero mira: “¿Se detuvo antes de la barda y esperó?”',
          buddyVoice: '“¡Llegaste primero!” “¡La fildeaste enfrente!”'
        },
        2: {
          label: 'Paso 2 Ritmo: atrápala y llévala enseguida al cortador',
          coachFocus: 'Después de atrapar, da el paso con el pie del lado del guante para quedar de frente al cortador y tira enseguida. El cortador sube las dos manos y pide la bola',
          coachNg: 'Tardar en girar después de atrapar / tirar sin mirar al cortador',
          buddyWatch: 'El cortador dice: “¿Volvió a mi pecho?”',
          buddyVoice: '“¡Tiro rápido!” “¡Llegó al cortador!”'
        },
        3: {
          label: 'Paso 3 Juego: cambia dónde pega, evita el doble',
          coachFocus: '[9 años o más] El coach cambia dónde y qué tan fuerte pega la bola en la barda cada vez, y un bateador-corredor intenta llegar a segunda. Lleva la bola a segunda, por el cortador, antes que el corredor (si pones un corredor en una base anterior, el cortador dice a qué base tirar)',
          coachNg: 'Leer mal el rebote y dejar que pase',
          buddyWatch: 'Quienes esperan juzgan: “¿La bola le ganó al corredor a segunda?”',
          buddyVoice: '“¡Out!” “¡Lectura perfecta!”'
        }
      }
    },
    catcher_throw_second: {
      name: 'Tiro del receptor a segunda',
      skillFocus: 'Rapidez de atrapar a tirar y un tiro preciso a segunda',
      steps: {
        1: {
          label: 'Paso 1 Base: de atrapar a la posición de tirar (sin tiro)',
          coachFocus: 'Con equipo y en posición, atrapa una bola lanzada suave, pasa la bola a la mano de tirar con pasos cortos y quédate en la posición de tirar (aquí sin tirar)',
          coachNg: 'Dar pasos grandes antes de levantarse después de atrapar',
          buddyWatch: 'Quien lanza mira: “¿La transferencia y los pies fueron juntos?”',
          buddyVoice: '“¡Transferencia rápida!” “¡Pasos cortos!”'
        },
        2: {
          label: 'Paso 2 Ritmo: distancia corta, tira hacia segunda',
          coachFocus: 'Pon a alguien que reciba a mitad de camino entre home y segunda, y tira a ritmo de “1-2-3” después de atrapar. Fija antes cuántas repeticiones hace cada jugador (por ejemplo, 10)',
          coachNg: 'Apurarse y tirar solo con el brazo, y el tiro sale en globo o desviado',
          buddyWatch: 'Quien recibe dice después de cada tiro: “¿Llegó a mi pecho?”',
          buddyVoice: '“¡Rápido, 1-2-3!” “¡Justo al pecho!”'
        },
        3: {
          label: 'Paso 3 Juego: de home a segunda con corredor',
          coachFocus: '[9 años o más] Tira de home a segunda. Un corredor sale desde primera, y quien cubre segunda (campocorto o segunda base, decidido antes del lanzamiento) hace el toque. El jardinero central se pone detrás de segunda. Tira bajo y fuerte: un bote está bien. Fija antes cuántas repeticiones hace cada jugador (por ejemplo, 5)',
          coachNg: 'El tiro sale alto y el toque llega tarde',
          buddyWatch: 'Quienes esperan cantan “Out” o “Safe”',
          buddyVoice: '“¡Out!” “¡Bajo y fuerte!”'
        }
      }
    },
    first_base_run: {
      name: 'Pasar corriendo la primera y pisar la base',
      skillFocus: 'Pasar corriendo la primera sin frenar y cómo pisar la base',
      steps: {
        1: {
          label: 'Paso 1 Base: pisa la parte de adelante de la base y pasa corriendo',
          coachFocus: 'Sal desde la posición de bateo, pisa el borde de adelante de la primera base (el lado más cercano a home) y sigue corriendo recto al menos 5 pasos',
          coachNg: 'Frenar antes de la base / saltar sobre la base',
          buddyWatch: 'Quienes esperan miran: “¿Frenó antes de la base?”',
          buddyVoice: '“¡A toda velocidad hasta el final!” “¡Pasaste corriendo!”'
        },
        2: {
          label: 'Paso 2 Ritmo: después de pasar, mira a la derecha enseguida',
          coachFocus: 'Después de pasar corriendo, mira a la derecha (hacia el terreno de foul) mientras sigues corriendo para ver si hubo un mal tiro, y para en el terreno de foul',
          coachNg: 'Parar con la cabeza abajo después de pasar corriendo',
          buddyWatch: 'El compañero mira: “¿Miró a la derecha después de pasar corriendo?”',
          buddyVoice: '“¡Miraste!” “¡Buena corrida!”'
        },
        3: {
          label: 'Paso 3 Juego: el coach de primera canta pasar corriendo o ir a segunda',
          coachFocus: '[9 años o más] Un coach de primera canta “¡Pasa!” o “¡Redondea!”. Con “Redondea”, abre la curva antes de la base, pisa la esquina de adentro y busca tomar segunda',
          coachNg: 'Correr siempre igual sin escuchar al coach de base',
          buddyWatch: 'Quienes esperan se turnan como coach de base y cantan',
          buddyVoice: '“¡Pasa!” “¡Redondea!”'
        }
      }
    },
    catch_ball_basics: {
      name: 'Lo básico de la pelota: agarre, paso y tiro al pecho',
      skillFocus: 'Agarrar la bola por las costuras y dar el paso hacia el compañero para tirar a su pecho',
      steps: {
        1: {
          label: 'Paso 1 Base: a corta distancia, agarre por las costuras y al pecho',
          coachFocus: 'A unos 10 m, agarra con el índice y el medio por las costuras y tira al pecho del compañero. Hasta 20 tiros cada uno. Quien tenga dolor en el hombro o el codo no tira',
          coachNg: 'Tirar sin revisar el agarre / tirar solo con el brazo y errar mucho el pecho',
          buddyWatch: 'El compañero mira: “¿Llegó a mi pecho?” y dice “¡Bien!” cuando llega',
          buddyVoice: '“¡Al pecho!” “¡Buen agarre!”'
        },
        2: {
          label: 'Paso 2 Ritmo: atrapa, da el paso y tira enseguida',
          coachFocus: 'Después de atrapar, pasa rápido la bola del guante a la mano, da el paso hacia el objetivo y tira. Alarga la distancia poco a poco, pero no tires con toda la fuerza (hasta 20 tiros cada uno)',
          coachNg: 'Tirar solo con el brazo, sin mover los pies',
          buddyWatch: 'Quienes esperan miran: “¿Dio el paso hacia el objetivo?”',
          buddyVoice: '“¡Paso!” “¡Cambio rápido!”'
        },
        3: {
          label: 'Paso 3 Juego real: tira a donde se movió tu compañero',
          coachFocus: 'Quien atrapa se mueve 2–3 pasos a la izquierda o a la derecha, y quien tira lanza a su pecho donde se movió. Hasta 20 tiros cada uno. Al final, gira los brazos para enfriar',
          coachNg: 'Tirar al lugar de antes cuando el compañero ya se movió',
          buddyWatch: 'Quien atrapa levanta la mano y dice “¡Aquí!” para mostrar el lugar',
          buddyVoice: '“¡Aquí!” “¡Buen tiro!”'
        }
      }
    },
    cover_backup: {
      name: 'Cubrir y respaldar: quién va a dónde en cada batazo',
      skillFocus: 'Aunque la pelota no vaya hacia ti, corre a tu lugar en cuanto batean',
      steps: {
        1: {
          label: 'Paso 1 Base: con la voz, todos corren a su lugar',
          coachFocus: 'El entrenador dice un batazo como “rodado al campocorto” o “sencillo al izquierdo”, y sin pelota todos corren a su lugar (cubrir una base o respaldar detrás)',
          coachNg: 'Quedarse quieto porque la pelota no es tuya',
          buddyWatch: 'El compañero mira: “¿Se movió justo después de la voz?”',
          buddyVoice: '“¡Base cubierta!” “¡Detrás!”'
        },
        2: {
          label: 'Paso 2 Ritmo: con pelota, ponte detrás del tiro',
          coachFocus: 'Se fildea un rodado de práctica y se tira, y quien respalda (el derecho detrás de primera, el lanzador detrás de home) llega antes que el tiro. Cada jugador hace hasta 5 tiros y se cambia',
          coachNg: 'Empezar a correr solo después de que el tiro se desvía',
          buddyWatch: 'Quienes esperan miran: “¿Llegó detrás antes que el tiro?”',
          buddyVoice: '“¡Llegaste antes!” “¡Respaldo bien!”'
        },
        3: {
          label: 'Paso 3 Juego real: con corredores, di a dónde vas',
          coachFocus: '[9 años o más] Se batea con corredores en base, y todos dicen “¡Base!”, “¡Cubro!” o “¡Detrás!” mientras corren. Cada jugador hace hasta 5 tiros y se cambia',
          coachNg: 'Dos jugadores van al mismo lugar sin hablar',
          buddyWatch: 'Quienes esperan leen en voz alta tarjetas de batazos que dicen a dónde va cada uno',
          buddyVoice: '“¡Base!” “¡Detrás!”'
        }
      }
    },
    tagup_advance: {
      name: 'Pisa y corre y decidir si avanzar',
      skillFocus: 'Decidir al batazo si volver o avanzar en elevados y rodados',
      steps: {
        1: {
          label: 'Paso 1 Base: volver o avanzar con la voz del entrenador',
          coachFocus: 'Los corredores están en una base, y el entrenador dice “Rodado”, “Elevado” o “Línea”. Con rodado van a la siguiente base; con elevado o línea vuelven a la base',
          coachNg: 'Pensar después de la voz y salir tarde',
          buddyWatch: 'El compañero mira: “¿Se movió justo después de la voz?”',
          buddyVoice: '“¡Rodado, corre!” “¡Volvió!”'
        },
        2: {
          label: 'Paso 2 Ritmo: con elevado atrapado, pisa la base y sal',
          coachFocus: 'El corredor de tercera tiene un pie en la base y sale en el momento en que el jardinero atrapa el elevado. El entrenador mira que el pie no se separe antes de la atrapada',
          coachNg: 'Separarse de la base antes de la atrapada',
          buddyWatch: 'Quienes esperan dicen “¡Atrapó!” como señal de salida',
          buddyVoice: '“¡Atrapó!” “¡Buena salida!”'
        },
        3: {
          label: 'Paso 3 Juego real: corre distinto según los outs',
          coachFocus: '[9 años o más] El entrenador dice los outs y luego lanza un elevado. Con dos outs, corre al batazo; con cero o un out, mira primero si lo atrapan',
          coachNg: 'Correr siempre igual sin revisar los outs',
          buddyWatch: 'Quienes esperan preguntan “¿Cuántos outs?” antes de cada pelota y el corredor responde',
          buddyVoice: '“¡Dos outs, ya!” “¡Mira primero!”'
        }
      }
    },
    pitcher_cover_first: {
      name: 'El lanzador cubre la primera base',
      skillFocus: 'Con un rodado al lado derecho, el lanzador corre enseguida a primera, recibe antes de la base y la pisa',
      steps: {
        1: {
          label: 'Paso 1 Base: con un rodado al lado derecho, corre a primera enseguida',
          coachFocus: 'Cuando el entrenador rueda un rodado al lado derecho, el lanzador corre a primera desde el final del lanzamiento. Sin pelota, aprende el camino (hasta un punto antes de la línea y luego paralelo a ella)',
          coachNg: 'Salir solo después de mirar la pelota / correr directo a la base',
          buddyWatch: 'El compañero mira: “¿Salió en el momento del batazo?”',
          buddyVoice: '“¡Saliste enseguida!” “¡Buen camino!”'
        },
        2: {
          label: 'Paso 2 Ritmo: recibe el tiro del de primera y pisa la base',
          coachFocus: 'El de primera fildea el rodado y le da al lanzador que corre un pase suave por abajo. El lanzador atrapa, pisa la esquina de la base y sigue hacia el terreno de foul. El lanzador y el de primera hacen hasta 10 repeticiones cada uno y se cambian',
          coachNg: 'Pararse sobre la base / quedarse en el camino del corredor',
          buddyWatch: 'Quienes esperan miran: “¿Siguió hacia el terreno de foul después de pisar?”',
          buddyVoice: '“¡La pisó!” “¡Se quitó del camino!”'
        },
        3: {
          label: 'Paso 3 Juego real: con corredor, hablen entre ustedes',
          coachFocus: '[9 años o más] Un corredor va a primera. El de primera dice “¡Cubre!”, el lanzador responde “¡Aquí!” y luego recibe. El lanzador y el de primera hacen hasta 10 repeticiones cada uno y se cambian. Los días con práctica de pitcheo, revisen el cansancio junto con el número de lanzamientos',
          coachNg: 'No hablar, y tanto el de primera como el lanzador van por la pelota',
          buddyWatch: 'Quien espera hace de corredor y dice si oyó la voz del lanzador',
          buddyVoice: '“¡Cubre!” “¡Aquí!”'
        }
      }
    }
  }
};
