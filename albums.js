const portrait = {
  id:'portrait', src:'assets/gallery/portrait.png', ratio:2/3,
  alt:'Lin Wu wearing a black helmet and a B1-2 sleeve patch, seen in profile.'
}
const albums = [
  {id:'2026-10-24', title:'24 October 2026', event:'Operation Xuanwu', frames:[
    {id:'canopy', alt:'A player under a canopy of bright green leaves.',ratio:3/4},
    {id:'red', alt:'A helmet and armband lit by red light at night.',ratio:4/3},
    {id:'green', alt:'A camouflaged player with amber lenses among tangled branches.',ratio:3/4},
    {id:'armband', alt:'Sunlight across a dark helmet and a red armband.',ratio:3/4}
  ]},
  {id:'2026-08-01', title:'1 August 2026', event:'Operation Monsoon II', frames:[
    {id:'pavilion', alt:'A player in black standing under the timber roof of a pavilion.',ratio:3/4},
    {id:'pair', alt:'Two players wearing blue armbands stand side by side in the sunlight.',ratio:1438/1080},
    {id:'pack', alt:'A black backpack between two blue armbands, seen from behind.',ratio:2/3},
    {id:'blue', alt:'Players in camouflage and black facing one another beneath the rafters.',ratio:3/2},
    {id:'shadows', alt:'Two long shadows on the path beside a wooden fence.',ratio:1438/1080},
    {id:'night', alt:'A line of trees across a field seen through a green night vision lens.',ratio:3/4}
  ]},
  {id:'2026-06-23', title:'23 June 2026', frames:[
    {id:'window', alt:'A player in black between the open doors of a car.',ratio:2/3},
    {id:'door', alt:'Two players beside an open car door, one kneeling in front.',ratio:3/4},
    {id:'reeds', alt:'Two helmeted players among tall green reeds.',ratio:3/2},
    {id:'dusk', alt:'Two players looking across an open lot at dusk.',ratio:4/3}
  ]}
]
for(const album of albums) for(const frame of album.frames) {
  frame.src = 'assets/gallery/photos/'+frame.id+'.webp'
  frame.thumb = 'assets/gallery/photos/'+frame.id+'-sm.webp'
}
