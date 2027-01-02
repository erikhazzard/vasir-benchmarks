const icon = (paths) =>
  `<svg viewBox="0 0 24 24" fill="currentColor" fill-rule="evenodd" aria-hidden="true">${paths}</svg>`

const shield = 'M12 1Q16 4 22 4.5C22 14.5 19.8 18.2 12 23C4.2 18.2 2 14.5 2 4.5Q8 4 12 1Z'
const cloverLeaf = 'M12 11C11 9.3 8 7.7 8 4.7C8 2.2 10.5 1.4 12 3C13.5 1.4 16 2.2 16 4.7C16 7.7 13 9.3 12 11Z'
const crestWing = 'M9.5 8C7 7.7 3.1 6.4.2 4Q.5 8.7 7 10.4L1.9 9.7Q3.2 13 8 13.2L4.6 13.7Q6.5 16.1 9.5 15.9Z'

export const glyphs = {
  attack: icon(`
    <g transform="rotate(45 12 12)">
      <path d="M12-2.3L14.5 2V15H9.5V2ZM12 1V14L13.3 12.8V3Z"/>
      <path d="M5.4 14.1L9 16H15L18.6 14.1L17 17.8H13V22L13.8 23.6L12 25.5L10.2 23.6L11 22V17.8H7Z"/>
    </g>`),

  defense: icon(`
    <path d="${shield}M12 3.7Q9.5 5.5 4.3 6.4Q4.6 16 12 20.5Q19.4 16 19.7 6.4Q14.5 5.5 12 3.7Z"/>
    <path d="M12 5.6Q14 7 18.1 7.7Q17.6 14 12 18.6Z"/>`),

  magic: icon(`
    <path d="M11 .5L13 8L16 6.5L14.6 9.6L22 12L14.6 14.1L16.5 17.5L13 15.8L11 23.5L9 15.8L5.5 17.5L7.4 14.1L0 12L7.4 9.6L5.5 6.5L9 8ZM11 8.6L8.6 12L11 15.4L13.4 12Z"/>
    <path d="M20 0L21 3L23.9 4L21 5L20 8L19 5L16.1 4L19 3ZM3.5 16L4.4 18.6L7 19.5L4.4 20.4L3.5 23L2.6 20.4L0 19.5L2.6 18.6Z"/>`),

  resistance: icon(`
    <path d="${shield}M12 4L10 9L5 11L10 13L12 19L14 13L19 11L14 9Z"/>
    <path d="M12 9L13.3 11L12 13L10.7 11Z"/>`),

  speed: icon(`
    <path d="M.7 21.6Q3.4 18.8 4.4 13C5.4 7 8.3 6.4 13 5.5Q20 4.2 23.8 1.8Q22 8.8 10.1 10.2Q15.6 10.4 21 8.5Q19 13.6 8.6 14.1Q13 14.8 17.4 13.7Q14.5 18 6.6 18.1Q4 21 .7 21.6Z"/>`),

  luck: icon(`
    <g transform="rotate(45 12 12) scale(1.07) translate(-.78 -.78)">
      ${[0, 90, 180, 270].map(angle => `<path transform="rotate(${angle} 12 12)" d="${cloverLeaf}"/>`).join('')}
    </g>
    <path d="M11.6 12Q13 19 9 22L12 23Q14 18 12.5 12Z"/>`),

  knight: icon(`
    <path d="${crestWing}"/>
    <path transform="translate(24 0) scale(-1 1)" d="${crestWing}"/>
    <path d="M12 .1L13.5 1.7L13 4.8L17 4L15.5 6.6H8.5L7 4L11 4.8L10.5 1.7ZM10.6 7.8H13.4V19L12 23.8L10.6 19Z"/>`),

  mage: icon(`
    <g transform="rotate(38 12 12)">
      <path d="M12-1.9L14.4 2L12 5.6L9.6 2Z"/>
      <path d="M8-1.7Q5 4 12 7Q19 4 16-1.7Q22 3 15 8L16 9H8L9 8Q2 3 8-1.7ZM10.4 10H13.6L12.7 22L12 25.3L11.3 22Z"/>
    </g>`),

  ranger: icon(`
    <path d="M1 3.1L5.6 3.8Q13.1 3.3 16.6 8.6Q20.7 12 20.2 18.4L20.9 23L18.7 20.8L17.8 16Q16.5 7.6 8 6.2L3.2 5.3Z"/>
    <path d="M1 3.1L20.9 23" fill="none" stroke="currentColor" stroke-width="1.2"/>
    <path d="M23 1L20.6 8L19.1 6.2L6.6 18.7L6.1 21L1 23L3 17.9L5.3 17.4L17.8 4.9L16 3.4Z"/>`),
}
