export const studyStore = {
  id: 'hwaseong-banwol',
  name: '화성반월점',
  distance: '494m',
  address: '경기 화성시 영통로 66',
  hours: '08:00 ~ 20:30',
}

export const nearbyStores = [
  {
    id: 'yeongtong-station',
    name: '수원영통역점',
    distance: '187m',
    address: '경기 수원시 영통구 봉영로 1569',
    hours: '07:30 ~ 21:50',
    map: { x: 40.6, y: 45.9 },
  },
  {
    id: 'suwon-yeongtong',
    name: '수원영통점',
    distance: '364m',
    address: '경기 수원시 영통구 봉영로 1623',
    hours: '07:00 ~ 21:00',
    map: { x: 76.4, y: 15.2 },
  },
  {
    id: 'yeongtong-ipark',
    name: '수원영통아이파크점',
    distance: '447m',
    address: '경기 수원시 영통구 반달로35번길 30',
    hours: '08:00 ~ 23:00',
    map: { x: 92, y: 47 },
  },
  {
    id: 'suwon-kyunghee',
    name: '수원경희대점',
    distance: '701m',
    address: '경기도 수원시 영통구 영일로6번길 35',
    hours: '08:00 ~ 22:00',
    map: { x: 49, y: 67 },
  },
  {
    id: 'kyunghee-foreign-studies',
    name: '경희외국어대학관점',
    distance: '980m',
    address: '경기도 용인시 기흥구 덕영대로 1732 121호 외국어대학관동',
    hours: '08:00 ~ 20:00',
  },
  {
    id: 'kyunghee-dormitory',
    name: '경희대국제캠퍼스기숙사점',
    distance: '1.1km',
    address: '경기 용인시 기흥구 덕영대로 1732',
    hours: '08:00 ~ 21:00',
  },
  {
    id: 'yeongtong-byeokjeokgol',
    name: '수원영통벽적골점',
    distance: '1.2km',
    address: '경기 수원시 영통구 덕영대로1555번길 16',
    hours: '08:00 ~ 22:00',
  },
]

const stores = new Map([studyStore, ...nearbyStores].map(store => [store.id, store]))

export function getStore(id) {
  return stores.get(id) ?? studyStore
}
