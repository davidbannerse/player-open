import {
  Player,
  PlayerModule,
  PlayerModuleSkin,
  PlayerModuleType,
  PlayerTeam,
  Cheer,
  CloudflareVideo,
  Form,
  Font,
  LightCheer,
  Media,
  PlayerAppearanceSettings,
  PlayerVideoSettings,
  PollAnswer,
  Poll,
  Ad,
  Page,
  VotePage,
} from 'smucio-stream-entities';

import { ICON_SAMSUNG, ICON_SKATEBOARD } from '@/examples/consts';

const player = new Player({
  id: '750d32c5-b8ec-43f7-90a0-4f9abd786513',
  key: '4e99e9b344af3684504a3c7750aa283c',
  title: 'oqssports.presentation',
  font: new Font({
    id: 'a',
    name: 'Custon Font',
    mime_type: 'font/sfnt',
  }),
  fan_reward_max: 100,
  fan_reward_page: new Page({
    lead: 'Ez a fan reward oldal lead-je',
    content: 'Ez a fan reward oldal content-je',
  }),
  appearance_settings: new PlayerAppearanceSettings({
    button_color: '#38138E',
    show_share_button: true,
    show_viewers: true,
  }),
  video_play_settings: new PlayerVideoSettings({
    autoplay: false,
    muted: true,
    loop: true,
  }),
  cloudflare_video: new CloudflareVideo({
    url: 'https://customer-ylfen2s4ap73yzru.cloudflarestream.com/adc9134bab359fc52de8efb192c1140e/manifest/video.m3u8',
  }),
  vote_page: new VotePage({
    label: 'Szavazás',
    sponsor: 'https://cdn2.thecatapi.com/images/183.jpg',
    poll_id: '283e9e7d-cb88-4b96-a862-b5931fd209c2',
  }),
  module: new PlayerModule({
    type: PlayerModuleType.Folder,
    title: 'Ez a fő folder',
    description: 'Legfelső modul, 2x2',
    icon: ICON_SKATEBOARD,
    sponsor_logo: ICON_SAMSUNG,
    background:
      'radial-gradient(159.23% 122.86% at 50.29% -6.57%, #5A33F4 0%, #10C285 100%)',
    background_image: new Media({
      url: 'https://cdn2.thecatapi.com/images/181.jpg',
    }),
    children: [
      new PlayerModule({
        type: PlayerModuleType.Folder,
        skin: PlayerModuleSkin.Box2x2,
        title: 'Egy külső folder',
        description: 'Második folder Box2x2',
        icon: ICON_SKATEBOARD,
        sponsor_logo: ICON_SKATEBOARD,
        background:
          'radial-gradient(159.23% 122.86% at 50.29% -6.57%, #5A33F4 0%, #10C285 100%)',
        background_image: new Media({
          url: 'https://cdn2.thecatapi.com/images/181.jpg',
        }),
        children: [
          new PlayerModule({
            type: PlayerModuleType.LightCheer,
            skin: PlayerModuleSkin.Box4x1,
            title: 'Belső cheer',
            description: 'Harmadik szint',
            icon: ICON_SKATEBOARD,
            light_cheer: new LightCheer({
              teams: [
                new PlayerTeam({
                  name: 'Team 1',
                  color: 'red',
                  logo: new Media({
                    url: 'https://cdn2.thecatapi.com/images/181.jpg',
                  }),
                }),
                new PlayerTeam({
                  name: 'Team 2',
                  color: 'blue',
                  logo: new Media({
                    url: 'https://cdn2.thecatapi.com/images/181.jpg',
                  }),
                }),
                new PlayerTeam({
                  name: 'Team 3',
                  color: 'green',
                  logo: new Media({
                    url: 'https://cdn2.thecatapi.com/images/181.jpg',
                  }),
                }),
              ],
            }),
          }),
          new PlayerModule({
            type: PlayerModuleType.Ad,
            ad: new Ad({
              media: new Media({
                url: 'https://cdn2.thecatapi.com/images/181.jpg',
              }),
              link: 'https://www.google.com',
              rounded: true,
            }),
          }),
          new PlayerModule({
            type: PlayerModuleType.Poll,
            skin: PlayerModuleSkin.Box4x1,
            icon: ICON_SKATEBOARD,
            title: 'Belső poll',
            description: 'Harmadik szint',
            poll: new Poll({
              id: '283e9e7d-cb88-4b96-a862-b5931fd209c2',
              question: 'What is your favorite BMX trick?',
              answers: [
                new PollAnswer({
                  text: 'Tailwhip',
                  id: 'a1',
                  color: '#695090',
                  votes: 324,
                }),
                new PollAnswer({
                  text: 'Barspin',
                  id: 'a2',
                  color: '#38138E',
                  votes: 310,
                }),
                new PollAnswer({
                  text: 'Backflip',
                  id: 'a3',
                  color: 'green',
                  votes: 151,
                }),
                new PollAnswer({
                  text: 'Superman',
                  id: 'a4',
                  color: 'red',
                  votes: 123,
                }),
              ],
            }),
          }),
          new PlayerModule({
            type: PlayerModuleType.Page,
            skin: PlayerModuleSkin.Box4x1,
            title: 'Belső Page',
            description: 'Harmadik szint',
            icon: ICON_SKATEBOARD,
            page: {
              lead: 'BMX racing became an Olympic sport in 2008, and the rules are set by the Union Cycliste Internationale (UCI). Here’s a simplified version of the BMX racing rules as they pertain to the Olympics:',
              content:
                "Competitors are classified by age and gender. In the Olympics, there are separate competitions for men and women. Equipment: Bikes must meet UCI specifications for BMX racing. Helmets are mandatory, and other protective gear such as gloves, long sleeves, and pants are highly recommended. Race Format: The competition typically includes seeding runs, quarterfinals, semifinals, and a final. The exact format can vary depending on the number of competitors. Competition Structure Seeding Phase: Riders compete in time trials to determine seeding for the initial heats. Motos (Heats): Riders are grouped into heats for the initial races. The best performers in these heats move on to the next round. Quarterfinals/Semifinals: The competition narrows as riders compete in quarterfinals and then semifinals, with only the top competitors advancing from each heat. Finals: The remaining riders compete in the final race to determine medal positions. Racing Rules Start: Races start with riders lined up behind a starting gate. When the gate drops, the race begins. Course: The BMX race course includes a series of jumps, banked corners, and other obstacles. Riders must remain on the course, and cutting the course can result in disqualification. Passing: Riders are allowed to pass each other, but must do so without intentionally causing contact or impeding another rider's progress. Finishing: The order in which riders cross the finish line determines their placement in that heat or final.",
              cloudflare_video: new CloudflareVideo({
                url: 'https://customer-ylfen2s4ap73yzru.cloudflarestream.com/adc9134bab359fc52de8efb192c1140e/manifest/video.m3u8',
              }),
            },
          }),

          new PlayerModule({
            type: PlayerModuleType.Form,
            skin: PlayerModuleSkin.Box4x1,
            title: 'Belső form',
            description: 'Harmadik szint',
            icon: ICON_SKATEBOARD,
            form: new Form({
              id: '4ca52947-9899-4004-adbe-a2c14ebe6100',
              title: 'Subscribe asdasda',
              description:
                'BMX racing became an Olympic sport in 2008, and the rules are set by the Union Cycliste Internationale (UCI). Heres a simplified version of the BMX racing rules as they pertain to the Olympics.',
              name_enabled: true,
              name_placeholder: 'Name',
              email_placeholder: 'Email',
              phone_enabled: true,
              phone_placeholder: 'Phone',
              checkbox_labels: [
                'I agree to the terms and conditions',
                'I agree to the privacy policy',
              ],
            }),
          }),
        ],
      }),

      new PlayerModule({
        type: PlayerModuleType.Folder,
        skin: PlayerModuleSkin.Box2x2,
        title: 'Külső folder',
        description: 'Második szint, ListItem',
        icon: ICON_SKATEBOARD,
        background:
          'radial-gradient(159.23% 122.86% at 50.29% -6.57%, #5A33F4 0%, #10C285 100%)',
        background_image: new Media({
          url: 'https://cdn2.thecatapi.com/images/181.jpg',
        }),

        children: [
          new PlayerModule({
            type: PlayerModuleType.Poll,
            skin: PlayerModuleSkin.Box4x1,
            icon: ICON_SKATEBOARD,
            title: 'Belső poll',
            description: 'Harmadik szint',
            poll: new Poll({
              id: '283e9e7d-cb88-4b96-a862-b5931fd209c2',
              question: 'What is your favorite BMX trick?',
              answers: [
                new PollAnswer({
                  text: 'Tailwhip',
                  id: 'a1',
                  color: '#695090',
                  votes: 324,
                }),
                new PollAnswer({
                  text: 'Barspin',
                  id: 'a2',
                  color: '#38138E',
                  votes: 310,
                }),
                new PollAnswer({
                  text: 'Backflip',
                  id: 'a3',
                  color: 'green',
                  votes: 151,
                }),
                new PollAnswer({
                  text: 'Superman',
                  id: 'a4',
                  color: 'red',
                  votes: 123,
                }),
              ],
            }),
          }),
          new PlayerModule({
            type: PlayerModuleType.Ad,
            ad: new Ad({
              media: new Media({
                url: 'https://cdn2.thecatapi.com/images/181.jpg',
              }),
              link: 'https://www.google.com',
              rounded: true,
            }),
          }),
          new PlayerModule({
            type: PlayerModuleType.Page,
            skin: PlayerModuleSkin.Box4x1,
            title: 'Megint belső page',
            description: 'harmadi szint',
            icon: ICON_SKATEBOARD,
            page: {
              lead: 'BMX racing became an Olympic sport in 2008, and the rules are set by the Union Cycliste Internationale (UCI). Here’s a simplified version of the BMX racing rules as they pertain to the Olympics:',
              content:
                'Competitors are classified by age and gender.[ad img="https://cdn2.thecatapi.com/images/181.jpg" link="http://google.com"] In the Olympics, there are separate competitions for men and women. Equipment: Bikes must meet UCI specifications for BMX racing. Helmets are mandatory, and other protective gear such as gloves, long sleeves, and pants are highly recommended. Race Format: The competition typically includes seeding runs, quarterfinals, semifinals, and a final. The exact format can vary depending on the number of competitors. Competition Structure Seeding Phase: Riders compete in time trials to determine seeding for the initial heats. Motos (Heats): Riders are grouped into heats for the initial races. The best performers in these heats move on to the next round. Quarterfinals/Semifinals: The competition narrows as riders compete in quarterfinals and then semifinals, with only the top competitors advancing from each heat. Finals: The remaining riders compete in the final race to determine medal positions. Racing Rules Start: Races start with riders lined up behind a starting gate. When the gate drops, the race begins. Course: The BMX race course includes a series of jumps, banked corners, and other obstacles. Riders must remain on the course, and cutting the course can result in disqualification. Passing: Riders are allowed to pass each other, but must do so without intentionally causing contact or impeding another rider\'s progress. Finishing: The order in which riders cross the finish line determines their placement in that heat or final.',
            },
          }),
        ],
      }),

      new PlayerModule({
        type: PlayerModuleType.Ad,
        ad: new Ad({
          media: new Media({
            url: 'https://cdn2.thecatapi.com/images/181.jpg',
          }),
          link: 'https://www.google.com',
          rounded: true,
        }),
      }),

      new PlayerModule({
        type: PlayerModuleType.Poll,
        skin: PlayerModuleSkin.Box2x2,
        icon: ICON_SKATEBOARD,
        title: 'Külső poll"',
        description: 'Második szint',
        poll: new Poll({
          id: '283e9e7d-cb88-4b96-a862-b5931fd209c2',
          question: 'What is your favorite BMX trick?',
          answers: [
            new PollAnswer({
              text: 'Tailwhip',
              id: 'a1',
              color: '#695090',
              votes: 324,
            }),
            new PollAnswer({
              text: 'Barspin',
              id: 'a2',
              color: '#38138E',
              votes: 310,
            }),
            new PollAnswer({
              text: 'Backflip',
              id: 'a3',
              color: 'green',
              votes: 151,
            }),
            new PollAnswer({
              text: 'Superman',
              id: 'a4',
              color: 'red',
              votes: 123,
            }),
          ],
        }),
      }),
      new PlayerModule({
        type: PlayerModuleType.Page,
        skin: PlayerModuleSkin.Box2x2,
        title: 'Külső page',
        description: 'Második szint',
        icon: ICON_SKATEBOARD,
        page: {
          lead: 'BMX racing became an Olympic sport in 2008, and the rules are set by the Union Cycliste Internationale (UCI). Here’s a simplified version of the BMX racing rules as they pertain to the Olympics:',
          content:
            'Competitors are classified by age and gender.[ad img="https://cdn2.thecatapi.com/images/181.jpg" link="http://google.com" rounded="true"] In the Olympics, there are separate competitions for men and women. Equipment: Bikes must meet UCI specifications for BMX racing. Helmets are mandatory, and other protective gear such as gloves, long sleeves, and pants are highly recommended. Race Format: The competition typically includes seeding runs, quarterfinals, semifinals, and a final. The exact format can vary depending on the number of competitors. Competition Structure Seeding Phase: Riders compete in time trials to determine seeding for the initial heats. Motos (Heats): Riders are grouped into heats for the initial races. The best performers in these heats move on to the next round. Quarterfinals/Semifinals: The competition narrows as riders compete in quarterfinals and then semifinals, with only the top competitors advancing from each heat. Finals: The remaining riders compete in the final race to determine medal positions. Racing Rules Start: Races start with riders lined up behind a starting gate. When the gate drops, the race begins. Course: The BMX race course includes a series of jumps, banked corners, and other obstacles. Riders must remain on the course, and cutting the course can result in disqualification. Passing: Riders are allowed to pass each other, but must do so without intentionally causing contact or impeding another rider\'s progress. Finishing: The order in which riders cross the finish line determines their placement in that heat or final.',
        },
      }),

      new PlayerModule({
        type: PlayerModuleType.Folder,
        skin: PlayerModuleSkin.Box2x2,
        title: 'Szurkolások',
        sponsor_logo: 'https://cddepn2.thecatapi.com/images/183.jpg', // URL vagy base64 image.
        children: [
          new PlayerModule({
            type: PlayerModuleType.Cheer,
            skin: PlayerModuleSkin.Box4x1,
            title: 'Kecskék vs. Kacsák',
            cheer: new Cheer({
              id: 'c6abb076-904f-4383-8334-d8cde7f3112d',
              teams: [
                new PlayerTeam({
                  id: '38c9633f-b17c-4bf8-8da2-0d28d8f42889',
                  name: 'Kecskék',
                  color: '#7e8089',
                  logo: new Media({
                    url: 'https://emojis.wiki/thumbs/emojis/goat.webp',
                  }),
                }),
                new PlayerTeam({
                  id: '50da5b14-f034-49b6-80f6-029e1c0428f4',
                  name: 'Kacsák',
                  color: '#f0ab1d',
                  logo: new Media({
                    url: 'https://i.pinimg.com/736x/3a/c2/aa/3ac2aae4b98f23ad9ac8325d0c9ba082.jpg',
                  }),
                }),
              ],
            }),
          }),

          new PlayerModule({
            type: PlayerModuleType.Cheer,
            skin: PlayerModuleSkin.Box4x1,
            title: 'Drukkolj bölönd',
            cheer: new Cheer({
              id: '2f470a84-45d8-41c3-91fd-ff171ef71257',
              teams: [
                new PlayerTeam({
                  id: 'd93149cf-c9bc-4b19-94a3-da6082d7d166',
                  name: 'Igen',
                  color: 'green',
                }),
                new PlayerTeam({
                  id: '6464746a-e6ae-4c3c-bfd7-50e83b07571d',
                  name: 'Talán',
                  color: '#f0ab1d',
                }),
                new PlayerTeam({
                  id: '9402e8a4-a531-413e-a473-dc86ee9b6a74',
                  name: 'Nem',
                  color: 'red',
                }),
              ],
            }),
          }),
        ],
      }),

      new PlayerModule({
        type: PlayerModuleType.Ad,
        ad: new Ad({
          media: new Media({
            url: 'https://cdn2.thecatapi.com/images/181.jpg',
          }),
          link: 'https://www.google.com',
          rounded: true,
        }),
      }),
    ],
  }),
});

export default player.toObject(false);
