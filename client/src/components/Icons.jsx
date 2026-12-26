import React from 'react'

const paths = {
  cart: 'M3 3h2l2.2 11.2a2 2 0 0 0 2 1.6h8.9a2 2 0 0 0 1.9-1.4L22 7H6 M10 21h.01 M18 21h.01',
  package: 'm12 2 9 5-9 5-9-5 9-5 M3 7v10l9 5 9-5V7 M12 12v10 M7.5 4.5l9 5',
  boxes: 'M3 7 9 4l6 3-6 3-6-3 M3 7v7l6 3 6-3V7 M15 10l4-2 4 2-4 2-4-2 M15 10v7l4 2 4-2v-7 M9 10v7',
  clipboard: 'M9 4h6l1 2h3v15H5V6h3l1-2 M9 4a3 3 0 0 0 6 0 M8 11h8 M8 15h8 M8 18h5',
  logout: 'M10 17l5-5-5-5 M15 12H3 M12 3h7a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-7',
  eye: 'M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12 M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6',
  eyeoff: 'm3 3 18 18 M10.6 10.6a2 2 0 0 0 2.8 2.8 M9.9 5.2A11 11 0 0 1 12 5c6.5 0 10 7 10 7a15 15 0 0 1-3.1 3.8 M6.2 6.2C3.5 8 2 12 2 12s3.5 7 10 7a10 10 0 0 0 4-.8',
  plus: 'M12 5v14 M5 12h14',
  minus: 'M5 12h14',
  trash: 'M3 6h18 M8 6V4h8v2 M19 6l-1 14H6L5 6 M10 11v5 M14 11v5',
  pencil: 'm4 16.5-.8 4.3 4.3-.8L20 7.5 16.5 4 4 16.5 M14.5 6 18 9.5',
  x: 'M18 6 6 18 M6 6l12 12',
  search: 'M20 20l-4.5-4.5 M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0',
  chevron: 'm6 9 6 6 6-6',
  sun: 'M12 3v2 M12 19v2 M3 12h2 M19 12h2 M5.6 5.6 7 7 M17 17l1.4 1.4 M18.4 5.6 17 7 M7 17l-1.4 1.4 M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0',
  sunset: 'M3 18h18 M5 14a7 7 0 0 1 14 0 M12 2v7 M4.9 6.9l1.4 1.4 M19.1 6.9l-1.4 1.4 M2 22h20',
  receipt: 'M5 2 7 4l2-2 3 2 3-2 2 2 2-2v20l-2-2-3 2-3-2-2 2-2-2-2 2V2 M9 9h6 M9 13h6 M9 17h4',
  fileplus: 'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z M14 2v6h6 M12 12v6 M9 15h6',
  arrow: 'M19 12H5 M12 19l-7-7 7-7',
  check: 'm5 12 4 4L19 6',
  alert: 'M10.3 3.9 2.5 18a2 2 0 0 0 1.7 3h15.6a2 2 0 0 0 1.7-3l-7.8-14.1a2 2 0 0 0-3.4 0 M12 9v4 M12 17h.01',
  store: 'M3 10V21h18V10 M2 10l2-7h16l2 7 M2 10a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0 M9 21v-7h6v7'
}
function Icon({ name, size = 18, ...props }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}><path d={paths[name] || paths.check}/></svg>
}
export const ShoppingCart = (p) => <Icon name="cart" {...p}/>
export const Package = (p) => <Icon name="package" {...p}/>
export const Boxes = (p) => <Icon name="boxes" {...p}/>
export const ClipboardList = (p) => <Icon name="clipboard" {...p}/>
export const LogOut = (p) => <Icon name="logout" {...p}/>
export const Eye = (p) => <Icon name="eye" {...p}/>
export const EyeOff = (p) => <Icon name="eyeoff" {...p}/>
export const Plus = (p) => <Icon name="plus" {...p}/>
export const Minus = (p) => <Icon name="minus" {...p}/>
export const Trash2 = (p) => <Icon name="trash" {...p}/>
export const Pencil = (p) => <Icon name="pencil" {...p}/>
export const X = (p) => <Icon name="x" {...p}/>
export const Search = (p) => <Icon name="search" {...p}/>
export const ChevronDown = (p) => <Icon name="chevron" {...p}/>
export const Sun = (p) => <Icon name="sun" {...p}/>
export const Sunset = (p) => <Icon name="sunset" {...p}/>
export const ReceiptText = (p) => <Icon name="receipt" {...p}/>
export const FilePlus2 = (p) => <Icon name="fileplus" {...p}/>
export const ArrowLeft = (p) => <Icon name="arrow" {...p}/>
export const Check = (p) => <Icon name="check" {...p}/>
export const AlertTriangle = (p) => <Icon name="alert" {...p}/>
export const Store = (p) => <Icon name="store" {...p}/>
