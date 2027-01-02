// CoachSync の英語のドリル図鑑・見本の文（CS_TEXT.en）。形は app.js の CS_TEXT.ja と同じ。
// langs.js の en の行の text: 'CS_TEXT_EN' から読む。英語の文はネイティブ未確認（DUGOUTTOOLS.md §2）。
// 書き方：{x}・{label} は app.js が値を入れる所なので、名前を変えない。
// 球数・本数・距離・秒などの数は、日本語の文と同じにする（テストで確かめる）。
// 「高学年向け」は年齢で書く（I18N.md 決定2：9〜12歳＝Ages 9+）。
window.CS_TEXT_EN = {
  categories: { fielding: 'Fielding', batting: 'Hitting', throwing: 'Throwing & catching', running: 'Baserunning & reaction', battery: 'Battery' },
  areas: {
    infield_diamond: 'Infield (left side & middle)',
    first_base_area: 'Foul territory, 1st-base side',
    third_base_area: 'Foul territory, 3rd-base side',
    outfield_left: 'Outfield (left field)',
    outfield_right: 'Outfield (right field)',
    backstop_net: 'In front of the backstop (tee work)'
  },
  stationLabels: ['Group A', 'Group B', 'Group C', 'Group D'],
  stationName: 'Station {x}',
  coaches: ['Coach Miller', 'Coach Davis', 'Coach Johnson', 'Coach Lee'],
  coachFallback: '{label} coach',
  posGroups: { battery: 'Battery group', infield: 'Infield group', outfield: 'Outfield group', batting: 'Hitting group', first: 'Group 1' },
  levelGroups: ['Advanced', 'Intermediate', 'Beginner', 'First-timers'],
  members: {
    three: 'Group A (4): Liam, Noah, Emma, Mason\nGroup B (4): Lucas, Sofia, Owen, Mia\nGroup C (4): Diego, Caleb, Ava, Ethan',
    two: 'Group A (4): Liam, Noah, Emma, Mason\nGroup B (4): Lucas, Sofia, Owen, Mia',
    position: 'Battery group (3): Liam, Noah, Emma\nInfield group (5): Mason, Lucas, Sofia, Owen, Mia\nOutfield group (4): Diego, Caleb, Ava, Ethan'
  },
  themes: {
    speed: 'Make clean plays at game speed (catch, then a quick 1-2 rhythm)',
    firstStep: 'Get a faster first step, and talk to teammates with clear calls',
    attack: 'Get a quick first step to the ball, and block balls you can\'t catch in front of you (play aggressive)',
    lowgrade: 'Pick one good-form point, and cheer each other on when you get it',
    rain: 'Watch your footing and don\'t overdo it (no sliding, no hard throws)',
    batting: 'Hit hard up the middle (aim batted balls at the net or away from people)'
  },
  flow: { warmup: 'Warm-up', catch: 'Catch play', cooldown: 'Cool-down', baserun: 'Baserunning', groundPrep: 'Field prep' },
  samples: {
    standard: { name: 'Usual practice (standard)', desc: '3 groups rotate through fielding, hitting and baserunning. Opens in the current layout' },
    lowgrade: { name: 'Ages 6–8', desc: 'Mostly Step 1, 10 minutes per rotation, drills with fewer throws' },
    small: { name: 'Small team', desc: '2 groups, 30 minutes each of fielding and hitting. Take a water break partway, and set reps per player (e.g., 10 grounders, 10 swings) before switching' },
    rain: { name: 'After rain', desc: 'Field prep first. No sliding and no hard throws' },
    defense: { name: 'Defense day', desc: 'Fielding only, by position (battery, infield, outfield). Put a non-throwing drill between throwing drills, and set each player\'s throw count first' },
    batting: { name: 'Hitting day', desc: 'Mostly tee work and bunting. Set reps per player (e.g., sets of 10) before switching, and watch where batted balls go' }
  },
  drills: {
    grounder_transfer: {
      name: 'Grounders and transfer (short-distance reps)',
      skillFocus: 'Fielding posture and a quick transfer',
      steps: {
        1: {
          label: 'Step 1 Basics: get in front, catch it at your belly button',
          coachFocus: 'Get in front of the ball, put the glove down on the ground, and field it in front of the belly button',
          coachNg: 'Standing tall and reaching with just the hands / head pops up as the ball arrives',
          buddyWatch: 'Kids waiting in line watch: "Did they field it in front of the belly button?"',
          buddyVoice: '"Nice and low!" "Right at the belly button!"'
        },
        2: {
          label: 'Step 2 Tempo: transfer on a "1-2" rhythm',
          coachFocus: 'After the catch, transfer quickly on a "1-2" rhythm into the throwing position',
          coachNg: 'Pausing after the catch / the throwing hand (right hand for righties) is away from the glove',
          buddyWatch: 'The next kid in line watches: "Is the throwing hand on the ball right after the catch?"',
          buddyVoice: '"Quick transfer!" "Great 1-2 rhythm!"'
        },
        3: {
          label: 'Step 3 Game-like: field balls to both sides, step toward first',
          coachFocus: 'After fielding a ball hit to either side, build momentum toward first with a right foot → left foot step (for righties)',
          coachNg: 'Drifting sideways off balance and throwing with just the arm',
          buddyWatch: 'The watcher checks: "After the catch, did they step toward first?"',
          buddyVoice: '"Nice footwork!" "Perfect steps!"'
        }
      }
    },
    fly_ball_dropstep: {
      name: 'Fly balls (drop step, going back)',
      skillFocus: 'Reading the ball and running back turned sideways',
      steps: {
        1: {
          label: 'Step 1 Basics: start turned sideways, catch with two hands',
          coachFocus: 'On the signal, turn sideways, get to the spot early, and catch with two hands just in front of the forehead',
          coachNg: 'Backpedaling while facing forward (they fall or misjudge the ball)',
          buddyWatch: 'The partner watches: "Did they turn sideways right at the start?"',
          buddyVoice: '"Quick turn!" "Two hands — nice catch!"'
        },
        2: {
          label: 'Step 2 Tempo: run back, stop at the spot, then catch',
          coachFocus: 'Run back as if the ball is going over your head, keep your eyes steady, and stop at the spot before catching',
          coachNg: 'Trying to catch on the run and the ball sails over the glove',
          buddyWatch: 'The watcher checks: "Were their feet set and eyes steady at the catch?"',
          buddyVoice: '"Good job going back!" "You were there early!"'
        },
        3: {
          label: 'Step 3 Game-like: call it, catch it, and get it right back to the infield',
          coachFocus: 'Call "I got it!" loudly before the catch, then step toward the infield right away',
          coachNg: 'Catching without calling / slow to get into throwing position after the catch',
          buddyWatch: 'The next kid in line watches: "Did they call it clearly before the catch?"',
          buddyVoice: '"Great call!" "Loud and clear!"'
        }
      }
    },
    relay_play: {
      name: 'Relay play (groups of 3, cutoff teamwork)',
      skillFocus: 'Sideways ready position and a straight throwing line',
      steps: {
        1: {
          label: 'Step 1 Basics: call with hands up, turn sideways before the catch',
          coachFocus: 'The relay player lines up between the thrower and the target, faces the thrower, and calls for the ball with both hands over the head. Just before the catch, open up toward the glove side and turn sideways',
          coachNg: 'Still facing straight on right up to the catch, never turning sideways (the throw to the next base takes longer)',
          buddyWatch: 'All three check together: "Are we in a straight line?"',
          buddyVoice: '"Straight line!" "I see your hands!"'
        },
        2: {
          label: 'Step 2 Tempo: catch on the glove side, throw without stopping',
          coachFocus: 'The relay player catches on the glove side (left side for righties) and goes straight into the throw to the next base',
          coachNg: 'Catching in front of the body and the feet stop',
          buddyWatch: 'The thrower checks: "Did I hit the relay player\'s glove-side shoulder (left shoulder for righties)?"',
          buddyVoice: '"Right on the glove side!" "Quick turn!"'
        },
        3: {
          label: 'Step 3 Game-like: move on the "Cut!" or "Let it go!" call',
          coachFocus: 'The last receiver (catcher or infielder) calls out "Cut!" or "Let it go!"',
          coachNg: 'Nobody makes a call after the throw and the relay player hesitates',
          buddyWatch: 'Everyone checks: "Was the next call made while the ball was in the air?"',
          buddyVoice: '"Great call!" "We connected with our voices!"'
        }
      }
    },
    tee_batting_center: {
      name: 'Tee work (up the middle, turn on the back leg)',
      skillFocus: 'A level swing and rotating around a steady axis',
      steps: {
        1: {
          label: 'Step 1 Basics: keep your head still, hit it up the middle',
          coachFocus: 'Keep looking at the tee for 1 second after contact, and drive a hard line drive up the middle. Hit into the net; whoever sets the ball steps back out of bat range after setting it. Keep everyone out of where batted balls go',
          coachNg: 'The head turns toward the pitcher too early at contact (pulling the head)',
          buddyWatch: 'The partner who sets the ball watches: "Did the chin come up at contact?"',
          buddyVoice: '"Head stayed down!" "What a line drive!"'
        },
        2: {
          label: 'Step 2 Tempo: load ("separation") and weight shift',
          coachFocus: 'As the front foot strides, keep the hands back (separation) to create a strong impact',
          coachNg: 'The hands move forward together with the front foot (no separation)',
          buddyWatch: 'The watcher checks: "Are the stride foot and hands moving at the same time?"',
          buddyVoice: '"Nice load!" "That ball was hit hard!"'
        },
        3: {
          label: 'Step 3 Game-like: hit to different locations and heights',
          coachFocus: 'Move the tee (high, low, inside, outside) every swing, and adjust the contact point forward or back',
          coachNg: 'Forcing a pull on every pitch with the same contact point',
          buddyWatch: 'The partner who sets the ball changes locations and checks: "Was there a hard hit to the opposite field?"',
          buddyVoice: '"Nice job hitting the location!" "Hard to the opposite field!"'
        }
      }
    },
    continuous_tee: {
      name: 'Rapid-fire toss (swing path and stamina)',
      skillFocus: 'A swing that holds up rep after rep, starting from the lower body',
      steps: {
        1: {
          label: 'Step 1 Basics: 10 balls at 70% effort, same path',
          coachFocus: 'Swing relaxed at 70% effort, finish all the way through, and get right back into the stance. The tosser stands diagonally in front, behind a protective screen, and the batter hits into the net',
          coachNg: 'Wobbling at the finish / swinging with just the arms and the bat drops',
          buddyWatch: 'The tosser checks that the hitter is back in the same stance before the next toss',
          buddyVoice: '"Good rhythm!" "3 more, swing through!"'
        },
        2: {
          label: 'Step 2 Tempo: one ball every 2 seconds',
          coachFocus: 'Hit 8 in a row at one ball every 2 seconds. Even when tired, swing by turning the hips',
          coachNg: 'Later in the set the head lunges forward and every hit is a grounder',
          buddyWatch: 'The next hitter watches: "Is the head still steady near the end?" and calls out',
          buddyVoice: '"Head\'s still!" "Last 2 — use your hips!"'
        },
        3: {
          label: 'Step 3 Game-like: hit tosses with changing speeds',
          coachFocus: 'The tosser mixes normal tosses with slow, high-arc tosses; the hitter stays back on the front leg and waits',
          coachNg: 'Lunging forward on the slow tosses',
          buddyWatch: 'The tosser checks: "Did they wait on the slow toss and let it come to them?"',
          buddyVoice: '"Nice job waiting!" "Let it come to you — great!"'
        }
      }
    },
    bunt_control: {
      name: 'Bunting stance and placement (3rd-base line, 1st-base line)',
      skillFocus: 'Using the knees as a cushion and the angle of the bat',
      steps: {
        1: {
          label: 'Step 1 Basics: bat at eye level, adjust with the knees',
          coachFocus: 'Hold the bat at eye level and adjust height by bending the knees, not by moving the hands. The pitcher tosses lightly from behind a protective screen, and keep everyone out of where the bunts roll',
          coachNg: 'Dropping the bat and pushing at the ball with the hands',
          buddyWatch: 'The watcher checks: "Are they adjusting height with the knees, not jabbing the bat forward?"',
          buddyVoice: '"Nice knees!" "You deadened it!"'
        },
        2: {
          label: 'Step 2 Tempo: square around quickly with the pitcher\'s motion',
          coachFocus: 'As the thrower lifts the leg, pivot the feet and get into the bunting stance quickly',
          coachNg: 'Rushing to get set after the ball is already coming',
          buddyWatch: 'The next kid in line watches: "Were they set when the pitcher lifted the leg?"',
          buddyVoice: '"Set early!" "Plenty of time!"'
        },
        3: {
          label: 'Step 3 Game-like: bunt toward cones on the 3rd- and 1st-base lines',
          coachFocus: 'Bunt the ball near a cone set by the line, with the first bounce landing fair',
          coachNg: 'Bunting it too hard and right back to the pitcher',
          buddyWatch: 'Everyone watches: "Did it stop right by the cone?" and claps when it does',
          buddyVoice: '"Perfect placement!" "Perfect sacrifice bunt!"'
        }
      }
    },
    quick_throw_accuracy: {
      name: 'Quick throws (accurately to the partner\'s chest)',
      skillFocus: 'Throws with good spin and a quick transfer',
      steps: {
        1: {
          label: 'Step 1 Basics: throw to the glove held at the partner\'s chest',
          coachFocus: 'From 10 m (about 33 ft), throw with straight backspin to the partner\'s glove held at the chest',
          coachNg: 'Elbow drops and the ball tails / throws the partner has to move to catch',
          buddyWatch: 'The receiver holds the glove at the chest and says right away: "Did it hit the chest glove?"',
          buddyVoice: '"Right on target!" "Great spin!"'
        },
        2: {
          label: 'Step 2 Tempo: throw within 1.5 seconds of the catch',
          coachFocus: 'From the catch, step and throw on a "1-2" count (up to 15 throws per player)',
          coachNg: 'Rushing so much that the elbow drops and control falls apart',
          buddyWatch: 'Partners check with each other: "Even when rushing, is it reaching the chest?"',
          buddyVoice: '"Quick and accurate!" "Great control!"'
        },
        3: {
          label: 'Step 3 Game-like: 10 throws for accuracy and time',
          coachFocus: 'Partners make 10 throws and count how many hit the chest, plus the time (no starting over; up to 15 throws per player)',
          coachNg: 'The receiver tries a sloppy one-handed catch and drops it',
          buddyWatch: 'Partners remind each other: "Catch with two hands, then throw right away"',
          buddyVoice: '"Two hands!" "Good tempo — 3 more!"'
        }
      }
    },
    lead_steal_reaction: {
      name: 'Leads, getting back, and reacting to start',
      skillFocus: 'Shifting weight in a low stance and a quick first step',
      steps: {
        1: {
          label: 'Step 1 Basics: take a 3-shuffle lead and get back',
          coachFocus: 'Take a lead with 3 side shuffles (a starting guide) without changing head height, and get back quickly feet-first on the signal (head-first only if your league allows it and the coach has checked)',
          coachNg: 'Hopping during the lead so the head bounces up and down',
          buddyWatch: 'Waiting kids watch: "Is the head moving up and down during the lead?"',
          buddyVoice: '"Nice and low!" "Quick back!"'
        },
        2: {
          label: 'Step 2 Tempo: read the pitcher and go',
          coachFocus: 'Watch the shoulders of the coach (acting as pitcher): go back on a pickoff, take off for second on a pitch',
          coachNg: 'Popping up straight first, then starting to run',
          buddyWatch: 'The watcher checks: "On the first step, is the head low and moving forward?"',
          buddyVoice: '"Fast first step!" "Great low start!"'
        },
        3: {
          label: 'Step 3 Game-like: secondary lead, read the ball and decide',
          coachFocus: 'Take a secondary lead with the pitch: go on a grounder, get back on a line drive',
          coachNg: 'Running without watching the ball',
          buddyWatch: 'Waiting kids act as base coaches and call "Back on a liner!" or "Go!"',
          buddyVoice: '"Good read!" "You heard the base coach!"'
        }
      }
    },
    baserunning_turn: {
      name: 'Baserunning (rounding the bag, touching the base)',
      skillFocus: 'Running without losing speed, and how to touch the base',
      steps: {
        1: {
          label: 'Step 1 Basics: curve out early, touch the inside corner',
          coachFocus: 'Start curving out about 3 steps before the base (a guide; adjust for speed), touch the inside corner of the base (the left foot if you can), and take the shortest path',
          coachNg: 'Running straight at the base, then swinging way wide',
          buddyWatch: 'Waiting kids watch: "Did they start the curve before the base?"',
          buddyVoice: '"Perfect turn!" "No slowing down!"'
        },
        2: {
          label: 'Step 2 Tempo: run through or round it — react to the call right away',
          coachFocus: 'Run all out from the batter\'s box and react right away to the coach\'s call near the base (run through / round it)',
          coachNg: 'Slowing down before touching the base',
          buddyWatch: 'Kids on the bench side watch: "Did they stay full speed until past the base?"',
          buddyVoice: '"All out to the end!" "Nice turn!"'
        },
        3: {
          label: 'Step 3 Game-like: two runners start at once, chase each other',
          coachFocus: 'Runners start at the same time from first and third and round the bases looking for the next one',
          coachNg: 'Looking down while touching the base and losing balance',
          buddyWatch: 'The whole team claps and cheers "Nice run!" to make it feel like a game',
          buddyVoice: '"Nice run!" "Going for the next base!"'
        }
      }
    },
    bullpen_pitch: {
      name: 'Bullpen with a set pitch count',
      skillFocus: 'Keeping the same delivery through the set number of pitches',
      steps: {
        1: {
          label: 'Step 1 Basics: set a pitch count, throw to the target glove',
          coachFocus: 'Set each pitcher\'s count before starting, based on age, recent pitching, and the next game (e.g., 20 pitches for ages 9+; don\'t make the game limit a practice target) and throw to the catcher\'s glove with the same delivery',
          coachNg: 'Throwing without counting / overthrowing with just the arm',
          buddyWatch: 'The next pitcher counts pitches out loud every 10 pitches and when 5 are left',
          buddyVoice: '"Nice pitch!" "5 more!"'
        },
        2: {
          label: 'Step 2 Tempo: throw with the same rhythm',
          coachFocus: 'After getting the ball back, throw the next one with the same rhythm. Don\'t go over the pitch count from Step 1',
          coachNg: 'Rushing with no break between pitches and the delivery falls apart',
          buddyWatch: 'The catcher says after each pitch: "Did I catch it without moving the glove?"',
          buddyVoice: '"Good rhythm!" "Same delivery!"'
        },
        3: {
          label: 'Step 3 Game-like: pitch to a set count',
          coachFocus: 'The catcher calls a count (e.g., 1 ball, 2 strikes) before each pitch. Don\'t go over the pitch count from Step 1',
          coachNg: 'After a few balls, aiming the ball and easing up on the arm',
          buddyWatch: 'The next pitcher acts as umpire and calls ball or strike out loud',
          buddyVoice: '"Strike!" "Good location!"'
        }
      }
    },
    catcher_blocking: {
      name: 'Catcher receiving and blocking',
      skillFocus: 'The glove setup and stopping balls in the dirt with the body',
      steps: {
        1: {
          label: 'Step 1 Basics: set up low, stick the catch',
          coachFocus: 'In full gear (mask, helmet, chest protector, shin guards, cup), set up low and catch balls tossed from close range without moving the glove (hold it 1 second after the catch)',
          coachNg: 'The glove drifts down or outward at the catch',
          buddyWatch: 'The thrower watches: "Is the glove still after the catch?"',
          buddyVoice: '"Stuck it!" "Great setup!"'
        },
        2: {
          label: 'Step 2 Tempo: block balls in the dirt with the body',
          coachFocus: 'On soft bounced balls from close range, tuck the chin, round the back, drop the knees to the ground, close the gap between the knees with the glove, block in front of the body, and keep the ball in front',
          coachNg: 'Reaching with just the glove and the ball gets by',
          buddyWatch: 'Waiting kids watch: "Did the ball drop in front of the body?"',
          buddyVoice: '"Nice stop!" "Kept it in front!"'
        },
        3: {
          label: 'Step 3 Game-like: block balls in the dirt to either side',
          coachFocus: 'On bounced balls to either side, step out at an angle, turn the whole body to square up, and keep the ball in front',
          coachNg: 'Blocking while still facing sideways and the ball bounces off to the side',
          buddyWatch: 'The thrower watches: "After the block, did they pick up the ball right away?"',
          buddyVoice: '"Nice block!" "Quick pickup!"'
        }
      }
    },
    pitcher_pickoff_fielding: {
      name: 'Pitcher pickoffs and fielding',
      skillFocus: 'Fielding position at the end of the delivery and footwork for the pickoff to first',
      steps: {
        1: {
          label: 'Step 1 Basics: finish the delivery in fielding position',
          coachFocus: 'Do the pitching motion without a ball (shadow throws), and right at the finish spread the feet and bring the glove out front in fielding position',
          coachNg: 'Finishing with the body falling off toward first and staying there',
          buddyWatch: 'The partner watches: "Right after the finish, is the glove out front?"',
          buddyVoice: '"Good fielding position!" "Glove out front!"'
        },
        2: {
          label: 'Step 2 Tempo: pickoff to first (footwork)',
          coachFocus: 'From the set position, step toward first and make the pickoff throw. Short distance — no need to throw hard',
          coachNg: 'Throwing before stepping toward first / throwing by turning just the shoulders',
          buddyWatch: 'The first-base player watches: "Did the foot step toward first before the throw?"',
          buddyVoice: '"Good step!" "Nice pickoff!"'
        },
        3: {
          label: 'Step 3 Game-like: field a comebacker and throw to first',
          coachFocus: 'Field a grounder the coach rolls in front of the mound, step toward first, and throw. Set the number of reps per player in advance (e.g., 5)',
          coachNg: 'Throwing by just turning the body, without stepping after the catch',
          buddyWatch: 'The first-base player tells them: "Did the throw come to my chest?"',
          buddyVoice: '"Nice fielding!" "Right to the chest!"'
        }
      }
    },
    ball_around_infield: {
      name: 'Around the horn (infield)',
      skillFocus: 'Speed from catch to throw, and footwork getting to the bag',
      steps: {
        1: {
          label: 'Step 1 Basics: get to the bag, throw to the chest',
          coachFocus: 'One player at each base: catch with a foot on the bag, then throw to the chest of the player at the next base (short distance is fine)',
          coachNg: 'Reaching for the ball before getting to the bag and the foot comes off / lobbing the throw',
          buddyWatch: 'Waiting kids watch: "Did it reach the receiver\'s chest?"',
          buddyVoice: '"Right to the chest!" "Nice throw!"'
        },
        2: {
          label: 'Step 2 Tempo: switch directions, move it faster',
          coachFocus: 'On the signal, switch direction (clockwise / counterclockwise) and throw on a "1-2" count after the catch. Time one full lap',
          coachNg: 'Rushing and throwing before the transfer is done, so the throw sails',
          buddyWatch: 'Waiting kids call out the time for each lap',
          buddyVoice: '"Quick 1-2!" "Faster time!"'
        },
        3: {
          label: 'Step 3 Game-like: add a tag and a cover',
          coachFocus: '[Ages 9+] After the catch, make a tag motion (as if touching a runner) before throwing to the next base. After throwing, get behind the base you threw to, in case the throw gets away',
          coachNg: 'Throwing right away without the tag motion / stopping to watch after the throw',
          buddyWatch: 'Waiting kids watch: "After the throw, did they run to cover?"',
          buddyVoice: '"Nice tag!" "Quick cover!"'
        }
      }
    },
    rundown: {
      name: 'Rundowns (pickle)',
      skillFocus: 'Chasing the runner back toward the lead base and getting the out with few throws',
      steps: {
        1: {
          label: 'Step 1 Basics: show the ball and chase the runner',
          coachFocus: 'Between two bases, hold the ball up high in the throwing hand where it can be seen, and chase the runner hard toward the lead base',
          coachNg: 'Chasing with the ball in the glove / faking throws over and over',
          buddyWatch: 'Waiting kids watch: "Could the partner see the ball?"',
          buddyVoice: '"Ball\'s showing!" "Chased all out!"'
        },
        2: {
          label: 'Step 2 Tempo: get the out with 1 throw',
          coachFocus: 'Throw when the receiver calls "Now!", and the receiver tags right away. The thrower peels off behind the receiver. Don\'t tag the runner hard',
          coachNg: 'Throwing from right behind the runner and hitting them / throwing before the call',
          buddyWatch: 'Waiting kids count: "How many throws did it take to get the out?"',
          buddyVoice: '"Now!" "Out with 1 throw!"'
        },
        3: {
          label: 'Step 3 Game-like: chase toward the lead base, out within 2 throws',
          coachFocus: '[Ages 9+] The runner runs for real. Chase the runner toward the lead base and get the out within 2 throws. Call the throwing lane (inside / outside) so the throw doesn\'t cross the runner',
          coachNg: 'Throwing back and forth so many times that the runner reaches the next base',
          buddyWatch: 'Waiting kids count the throws out loud',
          buddyVoice: '"Inside!" "Out in 2 throws!"'
        }
      }
    },
    bunt_defense: {
      name: 'Bunt defense (pitcher, first and third working together)',
      skillFocus: 'Deciding who fields it by calling out, and throwing accurately',
      steps: {
        1: {
          label: 'Step 1 Basics: the assigned player fields it and throws to first',
          coachFocus: 'The coach rolls a ball by hand; the player chosen beforehand (pitcher, first or third) fields it with two hands, steps toward first, and throws',
          coachNg: 'Scooping one-handed and bobbling it / throwing without stepping',
          buddyWatch: 'The player covering first says: "Did the throw come to my chest?"',
          buddyVoice: '"Right to the chest!" "Nice play!"'
        },
        2: {
          label: 'Step 2 Tempo: call out who takes it',
          coachFocus: 'Read where the ball is rolling: the fielder calls "I got it!" and the others call "One!" to give the base. The second baseman (or the coach if there isn\'t one) covers first. If the third baseman charges, the shortstop covers third; if the catcher comes out, the pitcher (or the coach) covers home',
          coachNg: 'Two players go for the same ball and collide / fielding it without a call',
          buddyWatch: 'Waiting kids watch: "Was there a call before the catch?"',
          buddyVoice: '"I got it!" "One!"'
        },
        3: {
          label: 'Step 3 Game-like: call the base to throw to',
          coachFocus: '[Ages 9+] Put a runner on first (or first and second). The catcher calls the base — "One," "Two" or "Three" — and the fielder throws there. Set the number of reps per player in advance (e.g., 5)',
          coachNg: 'Always throwing to first without listening for the call',
          buddyWatch: 'Waiting kids watch: "Did they throw to the base the catcher called?"',
          buddyVoice: '"Good decision!" "Just like the call!"'
        }
      }
    },
    cushion_ball: {
      name: 'Playing balls off the fence and getting them back in',
      skillFocus: 'Getting to where the ball will bounce off the fence, then throwing quickly to the cutoff',
      steps: {
        1: {
          label: 'Step 1 Basics: get to where it bounces back',
          coachFocus: 'The coach throws a ball off the fence (or net); get to where it will bounce back and field it in front of the body',
          coachNg: 'Running all the way to the fence and the rebound goes past',
          buddyWatch: 'The partner watches: "Did they stop short of the fence and wait?"',
          buddyVoice: '"You got there first!" "Fielded it in front!"'
        },
        2: {
          label: 'Step 2 Tempo: catch it, get it to the cutoff right away',
          coachFocus: 'After the catch, step with the glove-side foot to face the cutoff and throw right away. The cutoff raises both hands and calls for it',
          coachNg: 'Slow to turn after the catch / throwing without looking at the cutoff',
          buddyWatch: 'The cutoff player says: "Did it come back to my chest?"',
          buddyVoice: '"Quick throw!" "Got it to the cutoff!"'
        },
        3: {
          label: 'Step 3 Game-like: change where it hits, stop the double',
          coachFocus: '[Ages 9+] The coach changes where and how hard the ball hits the fence each time, and a batter-runner tries for second. Get the ball to second through the cutoff before the runner (when a runner is placed on an earlier base, the cutoff calls which base to throw to)',
          coachNg: 'Misreading the rebound and letting it get by',
          buddyWatch: 'Waiting kids judge: "Did the ball beat the runner to second?"',
          buddyVoice: '"Out!" "Perfect read!"'
        }
      }
    },
    catcher_throw_second: {
      name: 'Catcher throws to second',
      skillFocus: 'Speed from catch to throw, and an accurate throw to second',
      steps: {
        1: {
          label: 'Step 1 Basics: catch to throwing position (no throw)',
          coachFocus: 'In gear and set up, catch a tossed ball, transfer to the throwing hand while taking small steps, and stop in throwing position (no throw here)',
          coachNg: 'Big steps with the feet before standing up after the catch',
          buddyWatch: 'The thrower watches: "Did the transfer and footwork happen together?"',
          buddyVoice: '"Quick transfer!" "Small steps!"'
        },
        2: {
          label: 'Step 2 Tempo: short distance, throw toward second',
          coachFocus: 'Put a receiver about halfway between home and second, and throw on a "1-2-3" rhythm after the catch. Set the number of reps per player in advance (e.g., 10)',
          coachNg: 'Rushing and throwing with just the arm, so the throw loops or is yanked',
          buddyWatch: 'The receiver says after each throw: "Did it come to my chest?"',
          buddyVoice: '"Quick 1-2-3!" "Right to the chest!"'
        },
        3: {
          label: 'Step 3 Game-like: home to second with a runner',
          coachFocus: '[Ages 9+] Throw from home to second. A runner takes off from first, and the player covering second (shortstop or second baseman, decided before the pitch) makes the tag. The center fielder gets behind second. Throw low and hard — a one-hopper is fine. Set the number of reps per player in advance (e.g., 5)',
          coachNg: 'The throw sails high and the tag is late',
          buddyWatch: 'Waiting kids call "Out" or "Safe"',
          buddyVoice: '"Out!" "Low and hard!"'
        }
      }
    },
    first_base_run: {
      name: 'Running through first and touching the base',
      skillFocus: 'Running through first without slowing down, and how to touch the base',
      steps: {
        1: {
          label: 'Step 1 Basics: touch the front of the base and run through',
          coachFocus: 'Start from a hitting stance, touch the front edge of first base (the side closest to home), and keep running straight for at least 5 steps',
          coachNg: 'Slowing down before the base / jumping at the base',
          buddyWatch: 'Waiting kids watch: "Did they slow down before the base?"',
          buddyVoice: '"All out to the end!" "Ran right through!"'
        },
        2: {
          label: 'Step 2 Tempo: after running through, look right right away',
          coachFocus: 'After running through, look right (toward foul territory) while still running to check for an overthrow, and stop in foul territory',
          coachNg: 'Stopping with the head down after running through',
          buddyWatch: 'The partner watches: "Did they look right after running through?"',
          buddyVoice: '"You looked!" "Nice run!"'
        },
        3: {
          label: 'Step 3 Game-like: base coach calls run through or go to second',
          coachFocus: '[Ages 9+] A first-base coach calls "Run through!" or "Round it!" On "Round it," curve out before the base, touch the inside corner, and look to take second',
          coachNg: 'Always running the same way without listening to the base coach',
          buddyWatch: 'Waiting kids take turns as base coach and make the calls',
          buddyVoice: '"Run through!" "Round it!"'
        }
      }
    },
    catch_ball_basics: {
      name: 'Catch basics: grip, step, throw to the chest',
      skillFocus: 'Gripping across the seams and stepping toward your partner to throw to their chest',
      steps: {
        1: {
          label: 'Step 1 Basics: close range, grip across the seams, hit the chest',
          coachFocus: 'At about 10 m, grip with the index and middle fingers across the seams and throw to your partner’s chest. Up to 20 throws each. Kids with shoulder or elbow pain do not throw',
          coachNg: 'Throwing without checking the grip / throwing with the arm only and missing the chest by a lot',
          buddyWatch: 'The partner watches: "Did it come to my chest?" and says "Nice!" when it does',
          buddyVoice: '"Right to the chest!" "Good grip!"'
        },
        2: {
          label: 'Step 2 Tempo: catch, step, and throw right away',
          coachFocus: 'After catching, move the ball from glove to hand quickly, step toward the target, and throw. Widen the distance a little at a time, but do not throw all out (up to 20 throws each)',
          coachNg: 'Throwing with the arm only, feet not moving',
          buddyWatch: 'Waiting kids watch: "Did they step toward the target?"',
          buddyVoice: '"Step!" "Quick transfer!"'
        },
        3: {
          label: 'Step 3 Game-like: throw to where your partner moves',
          coachFocus: 'The catcher moves 2–3 steps left or right, and the thrower throws to their chest where they moved. Up to 20 throws each. Finish with arm circles to cool down',
          coachNg: 'Throwing to the old spot after the partner moves',
          buddyWatch: 'The catching kid raises a hand and calls "Here!" to show the spot',
          buddyVoice: '"Here!" "Nice throw!"'
        }
      }
    },
    cover_backup: {
      name: 'Covering and backing up: who goes where on each ball',
      skillFocus: 'Players not near the ball still run to their spot as soon as it is hit',
      steps: {
        1: {
          label: 'Step 1 Basics: on the call, everyone runs to their spot',
          coachFocus: 'The coach calls a ball such as "grounder to short" or "single to left", and without a ball everyone runs to their spot (cover a base or back up behind)',
          coachNg: 'Stopping because the ball is not yours',
          buddyWatch: 'The partner watches: "Did they move right after the call?"',
          buddyVoice: '"Covered the base!" "Got behind!"'
        },
        2: {
          label: 'Step 2 Tempo: with a ball, get behind the throw',
          coachFocus: 'Field a fungo, throw it, and the backup player (right fielder behind first, pitcher behind home) gets there before the throw. Each player makes up to 5 throws, then switch',
          coachNg: 'Starting to run only after the throw goes wild',
          buddyWatch: 'Waiting kids watch: "Did they get behind before the throw?"',
          buddyVoice: '"Beat the throw!" "Backup OK!"'
        },
        3: {
          label: 'Step 3 Game-like: with runners, call out where you are going',
          coachFocus: '[Ages 9+] Hit fungoes with runners on, and everyone calls "Base!", "Cover!", or "Behind!" as they run. Each player makes up to 5 throws, then switch',
          coachNg: 'Two players going to the same spot without talking',
          buddyWatch: 'Waiting kids read out ball cards that list where each player goes',
          buddyVoice: '"Base!" "Behind!"'
        }
      }
    },
    tagup_advance: {
      name: 'Tagging up and deciding to run',
      skillFocus: 'Deciding at the crack of the bat whether to go back or go ahead on fly balls and grounders',
      steps: {
        1: {
          label: 'Step 1 Basics: go back or go ahead on the coach’s call',
          coachFocus: 'Runners stand on a base, and the coach calls "Grounder", "Fly", or "Liner". On a grounder go to the next base; on a fly or liner go back to the base',
          coachNg: 'Thinking after the call and starting late',
          buddyWatch: 'The partner watches: "Did they move right after the call?"',
          buddyVoice: '"Grounder, go!" "Got back!"'
        },
        2: {
          label: 'Step 2 Tempo: on a caught fly, touch the base and go',
          coachFocus: 'A runner on third keeps a foot on the base, and runs the moment the outfield player catches the fly. The coach watches that the foot does not leave before the catch',
          coachNg: 'Leaving the base before the catch',
          buddyWatch: 'Waiting kids call "Caught!" as the start signal',
          buddyVoice: '"Caught!" "Nice start!"'
        },
        3: {
          label: 'Step 3 Game-like: change how you run with the outs',
          coachFocus: '[Ages 9+] The coach says the number of outs, then tosses a fly. With two outs, run at contact; with no one or one out, watch whether it is caught first',
          coachNg: 'Running the same way without checking the outs',
          buddyWatch: 'Waiting kids ask "How many outs?" before each ball and have the runner answer',
          buddyVoice: '"Two outs, go now!" "Watch first!"'
        }
      }
    },
    pitcher_cover_first: {
      name: 'Pitcher covering first base',
      skillFocus: 'On a grounder to the right side, the pitcher runs to first at once, takes the throw before the bag, and steps on it',
      steps: {
        1: {
          label: 'Step 1 Basics: on a grounder to the right side, run to first at once',
          coachFocus: 'When the coach rolls a grounder to the right side, the pitcher runs to first from the follow-through. Without a ball, learn the path (to a spot in front of the line, then parallel to it)',
          coachNg: 'Starting only after watching the ball / running straight at the bag',
          buddyWatch: 'The partner watches: "Did they start the moment the ball was hit?"',
          buddyVoice: '"Off right away!" "Good path!"'
        },
        2: {
          label: 'Step 2 Tempo: take the first baseman’s throw and step on the bag',
          coachFocus: 'The first baseman fields the grounder and gives the running pitcher a light underhand toss. The pitcher catches it, steps on the corner of the bag, and runs on into foul territory. Pitchers and first basemen each do up to 10 reps, then switch',
          coachNg: 'Stopping on the bag / standing in the runner’s path',
          buddyWatch: 'Waiting kids watch: "Did they run on into foul territory after stepping on it?"',
          buddyVoice: '"Stepped on it!" "Got out of the way!"'
        },
        3: {
          label: 'Step 3 Game-like: with a runner, talk to each other',
          coachFocus: '[Ages 9+] A runner runs to first. The first baseman calls "Cover!", the pitcher answers "Here!", then takes the throw. Pitchers and first basemen each do up to 10 reps, then switch. On days with pitching practice, check for fatigue together with the pitch count',
          coachNg: 'Not talking, so both the first baseman and the pitcher go for the ball',
          buddyWatch: 'A waiting kid is the runner and says whether they heard the pitcher’s call',
          buddyVoice: '"Cover!" "Here!"'
        }
      }
    }
  }
};
