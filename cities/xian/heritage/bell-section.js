// Approximate sections fitted to the west and southwest views. The floor
// and door heads stay fixed. Each course runs from its drip line to the
// face of the next drum, with the last hip tucked under the finial.
function hip(w,eave,peak,inside,kick){
 return {w,d:w,eave,rise:peak-eave,run:w-inside,kick,glazed:true,thickness:.365}
}

export const bellRoofs=[
 hip(13.29,13.78,15.456,8.34,.601),
 hip(11.978,20.773,22.818,8.06,.624),
 hip(11.324,24.055,32.5,.57,1.038)
]
