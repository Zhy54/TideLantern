/* 1.4 Beta 2. One-time gains only. Fees remain on the card variant. */
(function(root){
  'use strict';
  const data={
    standard:{
      tower:      {2:{sail:1}},
      pilot:      {2:{order:2}},
      warehouse:  {2:{stock:1}},
      merchant:   {2:{sail:2,stock:1}},
      rescue:     {2:{sail:3}},
      market:     {2:{trust:1}},
      breakwater: {2:{order:3}},
      patrol:     {2:{order:2,sail:1}},
      grain:      {2:{works:3}},
      clinic:     {2:{stock:2}},
      buoy:       {2:{sail:2,order:1}},
      dock:       {2:{order:2}},
      school:     {2:{trust:3}},
      tax:        {2:{trust:2}},
      coldstore:  {2:{money:2}},
      fire:       {2:{order:3}},
      fuel:       {2:{works:2}},
      ferry:      {2:{sail:2}},
      exchange:   {2:{stock:2}},
      ledger:     {2:{money:2,trust:1}}
    },
    harbor:{
      merchant:  {2:{sail:1}},  // 大船让出泊位
      grain:     {2:{works:1}}, // 留下的船板转给维修队
      exchange:  {2:{stock:1}}, // 整备好的绳索归库
      dock:      {2:{order:1}}, // 围栏隔开坏板
      heavyload: {2:{order:1}}, // 落下重物，解除吊索断裂的险情
      splitlot:  {2:{money:1}}, // 退箱当场收回首笔货款
      tariff:    {2:{order:1}}  // 保留同一套验税手续
    }
  };
  if(typeof module==='object'&&module.exports)module.exports=data;
  else root.HarborImmediate=data;
})(globalThis);
