# ElevenLabs Custom Voice Pack — BHARAT Open World

Generate each line below in **ElevenLabs** (recommended settings: *Multilingual v2*, Stability `0.45`, Similarity `0.78`, Style `0.25`), save the MP3 in **`public/voices/<filename>.mp3`**, and add `"<filename>"` to the `"clips"` array in **`public/voices/manifest.json`**.

Any clip you add here plays **automatically** with your real ElevenLabs audio; any clip not yet added falls back gracefully to built-in voice synthesis.

---

## 1. Police Dispatch & Law Enforcement (Deep / Urgent Indian Male)
| Filename | Dialogue Line |
|---|---|
| `police_dispatch.mp3` | All units! Suspect spotted. Picha karo aur ghera bandi karo! |
| `police_roadblock.mp3` | Control room! Aage roadblock aur spike strip laga di gayi hai. |
| `police_spikes.mp3` | Suspect ke tyre puncture ho gaye hain! Move in! |
| `police_witness.mp3` | Arre! Koi police ko phone kar raha hai! Jaldi roko! |
| `police_surrender.mp3` | Haath upar! Thana le chalo, fine bhar kar chhod diya jayega. |
| `police_bribe.mp3` | Theek hai bhai, is baar jaane de rahe hain. Sambhal kar chalna. |
| `police_cleared.mp3` | All units stand down. Suspect nazar se gayab ho gaya hai. |
| `police_nakabandi.mp3` | Arey! Nakabandi tod di! Police peeche lag gayi hai! |
| `police_echallan.mp3` | Dhyan se! Speed camera se E-Challan kat gaya hai. |
| `police_checking_done.mp3` | Checking complete. Bharat UPI se fine clear ho gaya. |

## 2. NPC Street Reactions (Casual / Dramatic Indian Voices)
| Filename | Dialogue Line |
|---|---|
| `npc_greet_1.mp3` | Namaste bhai! Kya haal hain? |
| `npc_greet_2.mp3` | Are waah, bilkul hero lag rahe ho! |
| `npc_greet_3.mp3` | Ram Ram ji! |
| `npc_threaten_1.mp3` | Bachao! Mujhe mat maarna! |
| `npc_threaten_2.mp3` | Arre baap re, chhod do mujhe! |
| `npc_rob_1.mp3` | Ye lo saara cash, bas jaane do! |
| `npc_rob_2.mp3` | Please! Mera purse mat lo! |
| `npc_intimidate.mp3` | Theek hai, phone rakh raha hoon! Kisi ko nahi bolunga! |
| `npc_film.mp3` | Bhai kya stunt tha! Reel viral ho jayegi! |
| `npc_holdup.mp3` | Haath upar! Jaldi saara cash bag mein daalo! |

## 3. Street Life, Services & UPI (Warm Friendly Indian Voice)
| Filename | Dialogue Line |
|---|---|
| `street_carwash.mp3` | Gaadi bilkul chamak gayi hai! Safe drive karein. |
| `street_treasure.mp3` | Shabash! Chhupa hua khazana mil gaya! |
| `street_atm.mp3` | ATM se paanch sau rupaye nikal gaye. |
| `street_delivery.mp3` | Delivery complete! Bharat UPI par tip aa gayi. |
| `street_puncture.mp3` | Puncture ban gaya bhai! Gaadi ready hai. |
| `street_chai.mp3` | Wah! Garam cutting chai pi kar maza aa gaya! |
| `voice_on.mp3` | Voice announcements chalu ho gaye hain. |

## 4. Grand Heist Crew (Cool Tactical Indian Voice)
| Filename | Dialogue Line |
|---|---|
| `heist_car_ready.mp3` | Getaway car ready hai! Ab vault ke paas jaakar breach karo! |
| `heist_hack.mp3` | Silent hack chal raha hai... thoda intezar karo! |
| `heist_breach_loud.mp3` | Vault udd gaya! Paisa le kar safehouse bhaago! |
| `heist_breach_stealth.mp3` | Vault khul gaya! Chup-chaap drop-off par pahucho! |

## 5. ISRO Space & Moon Mission (Epic Cinematic Narrator)
| Filename | Dialogue Line |
|---|---|
| `space_ready.mp3` | Vikram six launchpad ready hai! Rocket dabakar chaand par jayein. |
| `space_liftoff.mp3` | Three, two, one... Liftoff! Rocket antariksh ki taraf badh raha hai! |
| `space_orbit.mp3` | Hum antariksh mein pahunch gaye! Poora Solar System dekhein ya chaand par land karein. |
| `space_moon_land.mp3` | Mubarak ho! Hum chaand par land kar chuke hain! |
| `space_flag.mp3` | Chaand par Bharat ka Tiranga lehra gaya! Jai Hind! |
| `space_return.mp3` | Bharat mein wapsi mubarak ho! |
| `space_selfie.mp3` | Shandar selfie! Postcard album mein save ho gayi hai. |

## 6. Recommended Dynamic Announcements (Record templates or optional)
- **Vande Bharat Station**: `Yatri kripya dhyan dein...` (ticket, boarding, departing, arrived)
- **Air Bharat Airport**: `Attention passengers...` (checkin, boarding, takeoff, landed)
- **Volvo AC Bus & Sagarika Cruise**: (ticket, boarding, departing, arrived)
- **Empire & Bhokal Expansion (Optional new lines)**:
  - `empire_baraat_hijack.mp3` — *Baraat DJ hijack ho gaya! Dhol bajao aur road hilao!*
  - `empire_convoy.mp3` — *Highway par armored cash van dikha hai! Loot lo!*
  - `empire_raid.mp3` — *Khabardar! Rival gang ne hamare mohalle par raid maar di hai!*
  - `empire_bhokaata.mp3` — *Bho-Kaata! Kai Po Che! Patang kat gayi!*
  - `empire_contract_done.mp3` — *Delivery time par pahunch gayi! Bonus Bharat UPI par aa gaya.*
  - `empire_lanterns.mp3` — *Aasman mein Akash Diya ud rahe hain!*

## How to Activate
```json
{
  "clips": [
    "police_dispatch",
    "police_roadblock",
    "npc_greet_1",
    "space_liftoff"
  ]
}
```
Just list every `.mp3` filename (without `.mp3`) inside `public/voices/manifest.json` and refresh the game!
