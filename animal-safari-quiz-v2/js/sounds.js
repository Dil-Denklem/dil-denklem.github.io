/* Real animal recordings from Wikimedia Commons, played straight from Wikimedia's servers (MP3 copies, so iPads work).
   start/len pick the clip used (the recordings were not edited; the game plays a part of each one),
   peak lets the game raise quiet recordings to a similar loudness.
   Animals without an entry (goat, donkey, goose, snake, hamster, mouse) use the browser voice instead.
   Without internet the browser voice is used too. Credits: CREDITS.md and the album's Credits section. */

export const BASE = 'https://upload.wikimedia.org/wikipedia/commons/';
export const PAGE = 'https://commons.wikimedia.org/wiki/File:';

export const SOUND = {
 dog:{src:'transcoded/a/a2/Barking_of_a_dog.ogg/Barking_of_a_dog.ogg.mp3',start:0,len:2.61,peak:1.01,file:"Barking of a dog.ogg",by:"Amada44",lic:'CC BY-SA 3.0',licUrl:'https://creativecommons.org/licenses/by-sa/3.0'},
 cat:{src:'transcoded/8/81/Meow_of_a_Siamese_cat_-_freemaster2.wav/Meow_of_a_Siamese_cat_-_freemaster2.wav.mp3',start:0,len:1.52,peak:1,file:"Meow of a Siamese cat - freemaster2.wav",by:"freemaster2",lic:'CC0',licUrl:'https://creativecommons.org/publicdomain/zero/1.0/'},
 cow:{src:'transcoded/4/48/Mudchute_cow_1.ogg/Mudchute_cow_1.ogg.mp3',start:0,len:2.19,peak:0.77,file:"Mudchute cow 1.ogg",by:"Secretlondon",lic:'CC BY-SA 3.0',licUrl:'https://creativecommons.org/licenses/by-sa/3.0/'},
 pig:{src:'transcoded/a/ac/Pig_grunt_-_Erdie.ogg/Pig_grunt_-_Erdie.ogg.mp3',start:0,len:0.66,peak:0.87,file:"Pig grunt - Erdie.ogg",by:"erdie",lic:'CC BY 3.0',licUrl:'https://creativecommons.org/licenses/by/3.0'},
 sheep:{src:'transcoded/2/2a/Mudchute_sheep_1.ogg/Mudchute_sheep_1.ogg.mp3',start:0,len:1.14,peak:1.03,file:"Mudchute sheep 1.ogg",by:"Secretlondon",lic:'CC BY-SA 3.0',licUrl:'https://creativecommons.org/licenses/by-sa/3.0/'},
 horse:{src:'transcoded/d/db/Wiehern.ogg/Wiehern.ogg.mp3',start:0,len:2.27,peak:0.23,file:"Wiehern.ogg",by:"Hü.",lic:'Public domain',licUrl:''},
 chicken:{src:'transcoded/4/44/Hen_announcing_shes_lain_an_egg.ogg/Hen_announcing_shes_lain_an_egg.ogg.mp3',start:3.8,len:3,peak:1.01,file:"Hen announcing shes lain an egg.ogg",by:"alys",lic:'Public domain',licUrl:''},
 duck:{src:'transcoded/f/fa/Anas_platyrhynchos_-_Mallard_-_XC62258.ogg/Anas_platyrhynchos_-_Mallard_-_XC62258.ogg.mp3',start:0,len:3,peak:0.77,file:"Anas platyrhynchos - Mallard - XC62258.ogg",by:"Jonathon Jongsma",lic:'CC BY-SA 3.0',licUrl:'https://creativecommons.org/licenses/by-sa/3.0'},
 rooster:{src:'transcoded/c/c5/Rooster_crowing.ogg/Rooster_crowing.ogg.mp3',start:0,len:3.84,peak:0.71,file:"Rooster crowing.ogg",by:"Filo gèn'",lic:'CC BY-SA 4.0',licUrl:'https://creativecommons.org/licenses/by-sa/4.0'},
 turkey:{src:'transcoded/1/11/Gobbler.ogg/Gobbler.ogg.mp3',start:0,len:3,peak:0.97,file:"Gobbler.ogg",by:"bod",lic:'Public domain',licUrl:''},
 lion:{src:'transcoded/7/7d/Lion_raring-sound1TamilNadu178.ogg/Lion_raring-sound1TamilNadu178.ogg.mp3',start:4.9,len:3,peak:0.42,file:"Lion raring-sound1TamilNadu178.ogg",by:"த*உழவன்",lic:'Public domain',licUrl:''},
 monkey:{src:'transcoded/5/56/Pant-hoot_call_made_by_a_male_chimpanzee.ogg/Pant-hoot_call_made_by_a_male_chimpanzee.ogg.mp3',start:5,len:4,peak:0.75,file:"Pant-hoot call made by a male chimpanzee.ogg",by:"Pawel Fedurek et al.",lic:'CC BY 4.0',licUrl:'https://creativecommons.org/licenses/by/4.0'},
 bear:{src:'transcoded/4/4e/Bear_growl.ogg/Bear_growl.ogg.mp3',start:0.1,len:3,peak:0.68,file:"Bear growl.ogg",by:"Shizhao",lic:'CC BY 3.0',licUrl:'https://creativecommons.org/licenses/by/3.0'},
 owl:{src:'c/c1/Strix_aluco_-_Tawny_Owl_XC86915.mp3',start:5.5,len:3,peak:0.15,file:"Strix aluco - Tawny Owl XC86915.mp3",by:"Alexander Kurthy",lic:'CC BY-SA 4.0',licUrl:'https://creativecommons.org/licenses/by-sa/4.0'},
 wolf:{src:'transcoded/8/87/Wolf_howls.ogg/Wolf_howls.ogg.mp3',start:0.1,len:4,peak:0.19,file:"Wolf howls.ogg",by:"unknown",lic:'Public domain',licUrl:''},
 frog:{src:'transcoded/9/9f/Single_Frog_Croak.oga/Single_Frog_Croak.oga.mp3',start:0,len:3,peak:0.96,file:"Single Frog Croak.oga",by:"MichaeltheFox8621",lic:'CC BY-SA 4.0',licUrl:'https://creativecommons.org/licenses/by-sa/4.0'},
 elephant:{src:'transcoded/4/40/Elephant_voice_-_trumpeting.ogg/Elephant_voice_-_trumpeting.ogg.mp3',start:0,len:1.44,peak:0.28,file:"Elephant voice - trumpeting.ogg",by:"தகவலுழவன்",lic:'CC0',licUrl:'https://creativecommons.org/publicdomain/zero/1.0/'}
};
