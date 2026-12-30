// Original storefront copy. Public reference facts, product names and visual
// structure are retained; complete third-party articles/policies are not mirrored.
const section=(title,text)=>[{type:'h2',text:title},{type:'p',text}]
const policies={
 'terms-and-condition':{
 title:'Terms & Conditions',blocks:[
 ...section('Shopping with us','These terms explain how this storefront works. Please review the product information, your selected size, the delivery address and the final order total before submitting an order. Contact the store if any detail needs clarification.'),
 ...section('Product information and availability','Photographs illustrate the design of each item. Lighting and display settings may affect how a color appears. Available sizes, prices and stock are shown on the product page and confirmed when the order is submitted. Contact support about any product-specific measurements or material questions.'),
 ...section('Orders and payment','An order acknowledgement confirms that we have received your request. Orders using manual bank transfer remain on hold until funds have been independently verified. Do not send card numbers or sensitive payment information through contact forms or order notes.'),
 ...section('Prices and promotions','Orders are recorded in US dollars. Other displayed currencies are estimates for convenience. Promotions apply only when their conditions are met and the checkout accepts the code. The final order summary shows the amount due.'),
 ...section('Delivery and order changes','Check your delivery details carefully. If you need a change, contact support promptly with your order number. Changes may not be possible once preparation or shipment has started. See the separate shipping and cancellation pages for the store’s procedures.'),
 ...section('Returns and custom requests','Contact support before returning an item. Keep the item, packaging and order information available while your request is reviewed. Confirm the conditions for made-to-measure or personalized pieces before placing the order.'),
 ...section('Your account and privacy','Keep your sign-in details private and use a password that you do not use elsewhere. We use information supplied through the store to operate your account, respond to requests and manage orders. Read the privacy page for more information.'),
 ...section('Getting help','For order questions, use the contact form and include your order number where relevant. Never include a password, full payment-card details or other unnecessary sensitive information in a support message.')
 ]},
 'payment-policy':{title:'Payment Policy',blocks:[
 ...section('A clear payment process','The currently implemented payment option is manual bank transfer. The checkout does not collect card numbers and does not process card or PayPal payments. Reference payment graphics do not change the payment methods actually offered at checkout.'),
 ...section('Placing a bank-transfer order','Review your order summary and submit the order. Keep the confirmation number, then contact customer support through the store’s official channel for verified bank instructions. Quote the order number with your transfer so it can be matched to the purchase.'),
 ...section('Payment verification','Your order stays on hold and unpaid until the store independently confirms receipt of funds. A transfer receipt by itself does not mark the order as paid. Do not make a second payment without first discussing the existing transfer with support.'),
 ...section('Currency and totals','The store records order amounts in USD. Converted display prices are approximate; your bank may apply its own exchange rate and charges. Check the checkout summary for the order amount and applied promotion.'),
 ...section('Payment questions','If a payment appears delayed or duplicated, contact support with your order number and the transfer reference. Do not share bank passwords, one-time passcodes or payment-card security codes.')
 ]},
 'order-cancellation-policy':{title:'Order Cancellation Policy',blocks:[
 ...section('Requesting a cancellation','Contact support as soon as you decide to cancel. Include the order number and billing email so the team can find the correct purchase. A request is not confirmed until the store has reviewed the order and replied.'),
 ...section('Orders already in preparation','Cancellation options depend on the stage of the order. Preparation, customization or shipment may affect whether an order can be stopped. Ask support to confirm the available options before arranging a return or placing a replacement order.'),
 ...section('Paid orders','If you have already paid, ask support to confirm any eligible refund and the applicable process. A cancellation status or refund label in the account area does not itself transfer money. Retain the store’s written confirmation and your payment reference.'),
 ...section('If your order has shipped','Use the returns and exchange process if the parcel can no longer be stopped. Do not refuse or redirect a shipment without contacting the team first.')
 ]},
 'shipping-delivery':{title:'Shipping & Delivery',blocks:[
 ...section('Preparing your order','Check the delivery address, contact number and chosen size before placing an order. Preparation starts after the order and payment are confirmed. Customized pieces may need additional time; confirm the expected schedule with support.'),
 ...section('Delivery options','The current checkout applies free shipping. Delivery availability and destination-specific requirements should be confirmed with the store before purchase. No delivery date is guaranteed by the preview catalog.'),
 ...section('Following your parcel','When a carrier and tracking number have been assigned, you can find the shipment status using the order-tracking page. Enter the order number and the billing email used at checkout. Carrier updates may take time to appear.'),
 ...section('Customs and local requirements','International shipments may be subject to import rules, duties or destination checks. Confirm the rules that apply to your address and ask support about any unclear shipping terms before paying.'),
 ...section('Delivery assistance','If an address is wrong, a tracking update looks unusual or a parcel arrives damaged, contact support promptly with the order number and relevant details. Keep packaging available while the issue is investigated.')
 ]},
 'returns-and-exchange':{title:'Returns & Exchange',blocks:[
 ...section('Start with a support request','Before sending anything back, contact the store with your order number, billing email and the reason for the request. The team will confirm the return or exchange options and provide the appropriate instructions.'),
 ...section('Condition of the item','Keep the item unworn, clean and in its original condition while your request is reviewed. Retain tags and packaging where possible. Include clear photographs if the request concerns damage, an incorrect item or a manufacturing issue.'),
 ...section('Sizing and exchanges','For a sizing question, provide the selected size and the measurements relevant to your fit. An exchange depends on the product, its condition and replacement availability. Do not assume a replacement has been reserved until the store confirms it.'),
 ...section('Custom-made pieces','Made-to-measure and personalized purchases may have different conditions. Obtain the applicable terms before ordering and check your submitted measurements carefully.'),
 ...section('Refunds and return shipping','Ask the store to confirm eligibility, the return address, shipping responsibilities and any refund timeline in writing. A dashboard status is a record of the request; any refund must also be processed through the original payment arrangement.')
 ]},
 'privacy-policy':{title:'Privacy Policy',blocks:[
 ...section('Information supplied to the store','Account registration collects a name, email address and password. Orders also require billing and delivery details, contact information and the selected products. Contact requests and reviews contain the information you choose to submit.'),
 ...section('How information is used','The store uses these details to operate accounts, manage orders, respond to inquiries, support delivery and moderate reviews. Only provide information relevant to the request. Do not include payment-card details or passwords in a message or review.'),
 ...section('Passwords and sessions','Account passwords are stored as password hashes on the server, not as readable passwords in the browser. A session cookie maintains signed-in access. Password-reset links are time limited; successful resets revoke earlier authenticated sessions.'),
 ...section('Browser storage','Cart items, wishlist choices, the selected currency and a coupon preference are kept in browser-local storage. A demo order preview may be stored for the current browser session. Clearing site data removes these local preferences.'),
 ...section('Sharing and access','Authorized administrators can view order and customer-support information required to run the store. Delivery or payment arrangements may require information to be shared with the relevant service. The store owner must confirm its actual providers and retention practices before public operation.'),
 ...section('Your questions and requests','Use the contact form for privacy questions or a request relating to your account data. The team may need to verify ownership before making changes or disclosing personal information.')
 ]},
 'our-story':{title:'Our Story',blocks:[
 ...section('A wardrobe built around you','A favorite jacket becomes part of everyday life: the piece you reach for on a city morning, an evening out or an unplanned weekend. This collection brings together shapes and colors that make finding that piece a little easier.'),
 ...section('Explore your own style','Discover biker silhouettes, bombers, coats, blazers and occasionwear across the men’s and women’s collections. Browse by color or shape, compare the product photographs and choose the details that feel right for you.'),
 ...section('Details make the difference','Fit, material and finishing are worth considering together. Use the general size guide as a starting point, then ask about a specific garment if you need precise measurements. Custom-size requests provide another way to discuss your preferred fit.'),
 ...section('Here to help','Questions are part of choosing well. Our contact and callback pages make it easy to ask about a product, an existing order or the next step in your shopping journey.')
 ]},
 'jacket-process':{title:'Jacket Process',blocks:[
 ...section('Start with the design','Look at the silhouette, pocket placement, collar and fastening. Consider how you plan to wear the piece and which layers you want underneath. The product photographs are the starting point for these decisions.'),
 ...section('Check material and measurements','Review the listed material and available sizes. Compare measurements with a garment you already find comfortable. If a detail is missing, ask for confirmation instead of relying only on the product name.'),
 ...section('Choose the fit','Select a standard size or discuss custom measurements where available. Record chest, shoulder, sleeve and length measurements consistently. Check which measurements are body measurements and which describe the finished garment.'),
 ...section('Preparation and delivery','After order and payment confirmation, the store prepares the selected item and updates the shipment information when available. Keep your order number for any questions during this stage.'),
 ...section('Make it part of your wardrobe','Inspect your jacket when it arrives, try it on carefully and follow its care instructions. Contact support promptly if the item or fit needs attention.')
 ]},
 'how-to-care-a-jacket':{title:'Maintaining a Jacket',blocks:[
 ...section('Read the care label first','Different leathers, linings and surface finishes need different treatment. Follow the instructions supplied with your garment and ask a qualified cleaner when the appropriate method is unclear.'),
 ...section('Store with shape and breathing room','Use a suitably shaped hanger and give the garment room in the wardrobe. Avoid long periods of direct sunlight or heat. Let a damp jacket dry naturally in a ventilated place, away from radiators and hair dryers.'),
 ...section('Clean gently','Remove loose surface dust with a soft cloth. Test any suitable care product on an inconspicuous area first, and avoid harsh solvents or household detergents. Suede and specialist finishes may need their own tools and cleaning methods.'),
 ...section('Protect the finish','Do not apply conditioner or waterproofing products unless they are appropriate for the material and finish. More product is not necessarily better; follow the manufacturer’s directions and allow the garment to dry fully.'),
 ...section('Ask for specialist help','For persistent stains, changes to the surface or structural repairs, consult a leather-care specialist. Prompt, suitable care is preferable to experimenting with an aggressive treatment.')
 ]}
}
const blogIntros=[
 ['Build the look around the silhouette','A screen-inspired jacket works best when the rest of the outfit gives it space. Start with the overall shape, then choose a simple top and trousers that balance the proportions. You do not need to duplicate every detail to create a convincing personal interpretation.'],
 ['Keep color intentional','Pick one prominent color and repeat it sparingly. Black, off-white and denim are useful companions for a statement jacket. If the outer layer is already bold, quieter accessories help the outfit feel considered rather than crowded.'],
 ['Make room for the right fit','Try the jacket with the layers you actually plan to wear. Check shoulder placement, sleeve length and comfortable movement across the upper back. A size label alone cannot tell you how a particular cut will feel.'],
 ['Choose the occasion','Boots and denim can take an outfit in a relaxed direction, while tailored trousers and cleaner footwear create a sharper impression. Adjust the styling to your own day instead of treating a reference photograph as a fixed set of rules.'],
 ['Finish with confidence','Use the product photographs and listed details to compare possible pieces. Ask about measurements if you are unsure, and follow the care label once you have chosen. The strongest version of an inspired look is one that suits you comfortably.']
]
export function makeStoreCopy(data){
  for(const c of data.categories)c.description=`Explore ${c.title.toLowerCase()} in a range of silhouettes and finishes. Compare product photographs, choose your size and find a piece that fits your own style.`
  for(const p of data.products){p.referenceDetailsImported??=Boolean(p.fullDescription);p.description='';if(p.fullDescription)p.fullDescription=`Explore the ${p.name}. Compare the gallery views to see the cut, color and finishing details. Choose a standard size or discuss your measurements with our team if you need help deciding. Review the product specifications and care information before ordering.`}
  data.pages=data.pages.map(p=>policies[p.slug]?{...p,...policies[p.slug]}:p.slug==='blog'?{...p,blocks:[]}:p)
  data.blogs=data.blogs.map(b=>({...b,blocks:[{type:'p',text:`A practical, original styling guide to ${b.title.toLowerCase().replace(/[:.!?]+$/,'')}. Use the theme as a starting point, then adapt the outfit to your own wardrobe, fit preferences and occasion.`},...blogIntros.flatMap(([title,text])=>section(title,text))]}))
  data.copyNote='Original illustrative store copy; not a verbatim mirror of reference articles or policies. Review business policies before publication.'
  return data
}
