// Both windows derive question IDs from the same set selection.
const widths=[2,2,3,3,1]
function examItems(mode,index){
 if(mode===-1)return mockBank.flatMap((items,i)=>items.slice(index*widths[i],(index+1)*widths[i]))
 const size=widths[mode]
 if(size===3&&index>=16)return [mockBank[mode][48+index-16]]
 return mockBank[mode].slice(index*size,(index+1)*size)
}
function examTitle(mode,index){
 return mode===-1?'실전 모의고사 '+(index+1)+'회':'Part '+(mode+1)+' · '+(widths[mode]===3&&index>=16?'심화 '+(index-15):'세트 '+(index+1))
}
function examCount(mode){
 if(mode===-1)return 16
 return widths[mode]===3?18:50/widths[mode]
}
