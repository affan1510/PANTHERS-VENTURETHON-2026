export const products = [
 {id:"bag", category:"Embroidered bags and accessories", ps:"ګنډل شوې کڅوړې او لوازم", name:"Gul embroidered clutch", caption:"Burgundy clutch with geometric embroidery.", detail:"Hand embroidery. Burgundy and gold. Size 24 × 15 cm.", notes:"دا برګنډي کڅوړه په لاس ګنډل شوې ده. اندازه یې ۲۴ په ۱۵ سانتي متره ده.", question:"Does this bag have a lining?", questionPs:"ایا دا کڅوړه دننه استر لري؟", answer:"Yes. The bag has a cotton lining.", answerPs:"هو، کڅوړه دننه د پنبې استر لري.", costs:[1200,1500,3200,10000,600,1500,20,1]},
 {id:"shawl", category:"Premium scarves and shawls", ps:"لوړ کیفیت دستمالونه او شالونه", name:"Sabawoon woven shawl", caption:"Ivory shawl with a burgundy border.", detail:"Ivory colour, burgundy border. Handwoven finish.", notes:"دا شال په لاس اوبدل شوی دی. رنګ یې سپین او څنډې یې برګنډي دي.", question:"What are the finished dimensions?", questionPs:"د شال بشپړه اندازه څومره ده؟", answer:"The finished shawl is 180 × 65 cm.", answerPs:"د شال اندازه ۱۸۰ په ۶۵ سانتي متره ده.", costs:[2200,1800,5000,11000,550,1800,20,1]},
 {id:"cushion", category:"Designer cushion covers", ps:"د بالښتونو ګنډل شوي پوښونه", name:"Zar cushion cover", caption:"Ochre embroidery on a geometric cover.", detail:"45 × 45 cm. Ochre and charcoal embroidery.", notes:"دا د بالښت پوښ دی. اندازه یې ۴۵ په ۴۵ سانتي متره ده.", question:"Is the cushion insert included?", questionPs:"ایا بالښت هم د پوښ سره شامل دی؟", answer:"The price includes the embroidered cover only.", answerPs:"په بیه کې یوازې ګنډل شوی پوښ شامل دی.", costs:[1200,600,2200,3200,0,1200,0,6]},
 {id:"rug", category:"Limited-edition handwoven rugs", ps:"محدود شمېر لاسي غالۍ", name:"Darrah handwoven rug", caption:"Sage and terracotta geometric rug.", detail:"Handwoven. Sage and terracotta. Sample size 150 × 90 cm.", notes:"دا غالۍ په لاس اوبدل شوې ده. د نمونې اندازه ۱۵۰ په ۹۰ سانتي متره ده.", question:"Can you make a custom 180 × 120 cm rug?", questionPs:"ایا ۱۸۰ په ۱۲۰ سانتي متره غالۍ جوړولی شئ؟", answer:"We can discuss that size. A separate quote is needed.", answerPs:"د دې اندازې په اړه خبرې کولی شو. جلا بیه ورته پکار ده.", costs:[8000,9000,20000,45000,2000,6500,20,1]}
];

export function calculate([materials, labour, local, offer, packing, delivery, fees, quantity], shipment) {
 const localContribution=local-materials-labour;
 const costs=materials+labour+packing+delivery/(shipment?quantity:1);
 const retained=1-fees/100;
 const contribution=offer*retained-costs;
 const minimum=amount=>Math.max(0,Math.ceil(amount*100-1e-8)/100);
 return {local:localContribution, contribution, breakEven:minimum(costs/retained), difference:contribution-localContribution, parity:minimum((costs+localContribution)/retained)};
}

export function photoUrl(product) {
 return "./assets/"+product.id+".jpg";
}
