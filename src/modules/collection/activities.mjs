export const trails = {
  caatinga: { name: 'Caatinga', title: 'Trilha da Caatinga', stops: [37, 90, 36], prompts: ['De quem são essas pegadas?', 'Quem guarda água no caule?', 'Quem carrega a própria armadura?'] },
  manguezal: { name: 'Manguezal', title: 'Trilha do Manguezal', stops: [1, 5, 20], prompts: ['Quem caminha sobre a lama?', 'Quem vive preso às raízes?', 'Quem pesca com o bico?'] },
  litoral: { name: 'Litoral', title: 'Trilha do Litoral', stops: [13, 10, 14], prompts: ['Quem se agarra com a cauda?', 'Quem se esconde entre as pedras?', 'Quem descansa no fundo do mar?'] },
};
export const albumCards = [41, 36, 30, 37];
const shortId = () => Array.from(crypto.getRandomValues(new Uint8Array(4)), n => n.toString(16).padStart(2, '0')).join('');
export function newAlbum() {
  const member = shortId();
  return {member, room: shortId(), members: {[member]: 0}, previous: {}};
}
export function albumView(album) {
  const {member,room,members} = album;
  const bits = Object.values(members).reduce((a,b) => a | b, 0);
  return {member,room,members,cards:albumCards.filter((_,i) => bits & (1 << i)),
    code: ['BDX1', room, ...Object.entries(members).map(([id,mask]) => id + mask.toString(16))].join('-')};
}
export function importAlbum(album, input, join) {
  const code = String(input).trim().toLowerCase();
  if (!/^bdx1-[0-9a-f]{8}(?:-[0-9a-f]{9}){1,128}$/.test(code)) throw new Error('Código da turma inválido.');
  const [,room,...records] = code.split('-');
  if (room !== album.room && !join) return {confirm: true, room};
  const members = {...(room === album.room ? album.members : album.previous[room])};
  members[album.member] ??= 0;
  for (const record of records) {
    const id = record.slice(0,8);
    members[id] = (members[id] || 0) | parseInt(record[8],16);
  }
  if (Object.keys(members).length > 128) throw new Error('Esta turma está cheia.');
  if (room !== album.room) album.previous[album.room] = album.members;
  album.room = room; album.members = members;
  return albumView(album);
}
