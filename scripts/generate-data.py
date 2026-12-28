"""Generates the fictional datasets in src/data. Run from the project root: python3 scripts/generate-data.py"""
import json, random
random.seed(11)
def out(n,o): json.dump(o,open(f'src/data/{n}.json','w'),ensure_ascii=False,indent=1)
LOC={
'Mumbai':[('Bandra West',19.060,72.830),('Andheri West',19.130,72.834),('Powai',19.118,72.906),('Worli',19.012,72.822),('Lower Parel',18.997,72.830),('Juhu',19.104,72.831),('Goregaon East',19.164,72.862),('Borivali West',19.232,72.842),('Chembur',19.055,72.900),('Bandra Kurla Complex',19.066,72.866),('Malad West',19.186,72.840)],
'Navi Mumbai':[('Vashi',19.077,73.002),('Nerul',19.033,73.020),('Kharghar',19.040,73.068),('Belapur',19.016,73.040)],
'Thane':[('Ghodbunder Road',19.262,72.968),('Majiwada',19.217,72.983),('Kolshet Road',19.243,72.996)],
'Pune':[('Koregaon Park',18.536,73.894),('Baner',18.559,73.787),('Hinjewadi',18.591,73.738),('Kharadi',18.551,73.941),('Viman Nagar',18.568,73.914),('Kothrud',18.507,73.808)],
'Bengaluru':[('Indiranagar',12.978,77.641),('Whitefield',12.970,77.750),('Koramangala',12.935,77.624),('HSR Layout',12.912,77.645),('Hebbal',13.036,77.597),('Sarjapur Road',12.905,77.690),('MG Road',12.975,77.606)],
'Gurugram':[('Golf Course Road',28.447,77.100),('Dwarka Expressway',28.510,76.985),('Sector 65',28.405,77.066)],
'Noida':[('Sector 150',28.432,77.480),('Sector 94',28.545,77.327)],
'Delhi':[('Vasant Kunj',28.529,77.152),('Dwarka',28.592,77.046),('Saket',28.524,77.213),('Greater Kailash',28.548,77.238),('Connaught Place',28.631,77.219),('Hauz Khas',28.549,77.200)]}
REG={'Mumbai':'mumbai','Navi Mumbai':'mumbai','Thane':'mumbai','Pune':'pune','Bengaluru':'bengaluru','Delhi':'delhi','Gurugram':'delhi','Noida':'delhi'}
IMG={'Mumbai':'city-01','Navi Mumbai':'city-03','Thane':'tower-19','Pune':'city-08','Bengaluru':'city-04','Delhi':'city-06','Gurugram':'tower-08','Noida':'tower-10'}
out('locations',[dict(id=f"{c}-{n}".lower().replace(' ','-'),city=c,name=n,lat=la,lng=ln,region=REG[c],active=True) for c,l in LOC.items() for n,la,ln in l])
out('cities',[dict(name=c,region=REG[c],image=IMG[c]+'.webp') for c in LOC])

AG=[('Harbourline Realty','Mumbai',2009,'Sea-facing and premium homes across the western suburbs.'),('Banyan & Stone','Pune',2013,'Family homes and gated communities in Pune.'),('Deccan Square Advisors','Bengaluru',2011,'Residential and workspace advisory for growing teams.'),('Northfield Estates','Delhi',2006,'Independent floors and builder homes in South Delhi.'),('Creekside Property Partners','Navi Mumbai',2015,'Planned-township specialists for Navi Mumbai and Thane.')]
out('agencies',[dict(id=f'g{i+1}',name=n,city=c,founded=y,about=a,status='Active') for i,(n,c,y,a) in enumerate(AG)])
A=[('Rohan Deshmukh','g1',11,['Mumbai'],['Luxury apartments','Sea-facing homes'],4.9,'Verified','p3'),
('Naina Kapoor','g4',9,['Delhi','Gurugram','Noida'],['Builder floors','Independent houses'],4.8,'Verified','p2'),
('Kabir Nair','g3',7,['Bengaluru'],['Office space','Apartments'],4.7,'Verified','p2'),
('Ishita Rao','g3',6,['Bengaluru'],['Villas','New projects'],4.8,'Verified','p2'),
('Sanjay Kulkarni','g2',18,['Pune'],['Villas','Resale homes'],4.9,'Verified','p3'),
('Meher Qureshi','g5',8,['Navi Mumbai','Thane'],['Gated communities','First-time buyers'],4.6,'Verified','p2'),
('Arjun Sethi','g1',5,['Mumbai','Thane'],['Rentals','Corporate leasing'],4.5,'Verified','p1'),
('Tara Joshi','g2',4,['Pune'],['Rentals','Student housing'],4.4,'Verified','p1'),
('Prakash Shetty','g5',21,['Navi Mumbai','Mumbai'],['Commercial property','Land and plots'],4.7,'Pending',None),
('Zoya Ansari','g4',3,['Delhi','Noida'],['Rentals','Retail space'],4.3,'Pending',None)]
RV=['Answered every question on the society rules before we visited. No pressure at any point.','Showed us four homes in one afternoon and was honest about the parking situation.','Paperwork moved quickly and I always knew what the next step was.','Good knowledge of the micro-market. The price guidance was accurate.','Was patient with our changing budget. We found a place in three weeks.','Clear about the maintenance costs, which other agents skipped.']
RN=['Leela M.','Farhan S.','Deepa V.','Nikhil G.','Ananya B.','Yusuf K.','Rhea T.']
agents=[]
for i,(n,g,y,ci,sp,r,v,pl) in enumerate(A):
    agents.append(dict(id=f'a{i+1}',name=n,agencyId=g,photo=f'agent-{i+1:02d}.webp',experience=y,cities=ci,specialisations=sp,languages=random.sample(['English','Hindi','Marathi','Kannada','Gujarati','Punjabi'],3),rating=r,verification=v,status='Active',planId=pl,joinedDaysAgo=90+i*61 if v=='Verified' else 3+i,
      bio=f"{n.split()[0]} has spent {y} years helping families and businesses find property in {' and '.join(ci)}, with a focus on {sp[0].lower()} and {sp[1].lower()}.",
      responseMins=random.choice([10,15,20,30,45]),dealsClosed=y*9+random.randint(3,18),
      reviews=[dict(id=f'r{i}-{k}',name=random.choice(RN),rating=random.choice([5,5,4]),text=t,daysAgo=12+k*27+i) for k,t in enumerate(random.sample(RV,3 if v=='Verified' else 1))]))
out('agents',agents)

C=['Aarav Mehta','Priya Raghavan','Vikram Chauhan','Sneha Patil','Imran Sheikh','Kavya Hegde','Rahul Bhatia','Aditi Kale','Joseph Dsouza','Pooja Malhotra','Siddharth Iyer','Neha Agarwal','Manav Gill','Lakshmi Menon','Tanvi Shah']
CC=['Mumbai','Bengaluru','Delhi','Pune','Mumbai','Bengaluru','Delhi','Pune','Mumbai','Delhi','Bengaluru','Navi Mumbai','Delhi','Thane','Mumbai']
out('customers',[dict(id=f'c{i+1}',name=n,city=CC[i],status='Suspended' if i==12 else 'Active',joinedDaysAgo=4+i*13,intent=random.choice(['Buying','Renting','Selling'])) for i,n in enumerate(C)])

BASE=['Lift','Power backup','24x7 security','Covered parking','Water storage']
LUX=['Swimming pool','Gymnasium','Clubhouse','Landscaped garden','Children\'s play area','Jogging track','Concierge','EV charging','Indoor games','Terrace deck']
COM=['Lift','Power backup','24x7 security','Visitor parking','Central air conditioning','Cafeteria','Conference room','Fibre internet','Fire safety system']
# title, building, city, locality, purpose, category, type, bhk, bath, area, price, furnishing, status, agent, lead image, featured, possession
P=[
('Sea-view 4 BHK with wraparound deck','Marlin Point','Mumbai','Worli','Buy','Residential','Apartment',4,5,3250,184500000,'Semi-furnished','Published','a1','tower-02',1,'Ready to move'),
('Corner 3 BHK near Carter Road','Tamarind Court','Mumbai','Bandra West','Buy','Residential','Apartment',3,3,1680,97500000,'Fully furnished','Published','a1','living-01',1,'Ready to move'),
('Lake-facing 2 BHK in Powai','Willow Terraces','Mumbai','Powai','Buy','Residential','Apartment',2,2,1040,28500000,'Semi-furnished','Published','a1','tower-04',0,'Ready to move'),
('Furnished 2 BHK close to the metro','Saffron Heights','Mumbai','Andheri West','Rent','Residential','Apartment',2,2,890,78000,'Fully furnished','Published','a7','living-05',1,'Ready to move'),
('Penthouse with private terrace','The Alcove','Mumbai','Lower Parel','Buy','Residential','Penthouse',4,5,4100,265000000,'Fully furnished','Published','a1','tower-05',1,'Ready to move'),
('Beachside 3 BHK on a quiet lane','Coral Row','Mumbai','Juhu','Rent','Residential','Apartment',3,3,1550,215000,'Fully furnished','Published','a7','living-08',0,'Ready to move'),
('Plug-and-play office, 42 desks','Meridian Works','Mumbai','Bandra Kurla Complex','Rent','Commercial','Office space',0,2,2600,620000,'Fully furnished','Published','a1','office-02',1,'Ready to move'),
('Garden-facing 1 BHK for first-time buyers','Fernleigh','Mumbai','Borivali West','Buy','Residential','Apartment',1,1,520,11200000,'Unfurnished','Published','a7','tower-07',0,'Under construction'),
('Bright 2 BHK near Film City','Kestrel Park','Mumbai','Goregaon East','Buy','Residential','Apartment',2,2,860,19800000,'Unfurnished','Published','a7','tower-08',0,'Under construction'),
('High-street shop with double frontage','Linden Arcade','Mumbai','Chembur','Buy','Commercial','Retail shop',0,1,640,31500000,'Unfurnished','Published','a9','retail-01',0,'Ready to move'),
('Compact studio for working professionals','Kite House','Mumbai','Malad West','Rent','Residential','Studio',1,1,380,32000,'Fully furnished','Published','a7','bed-04',0,'Ready to move'),
('Creek-view 3 BHK with two balconies','Mangrove Bay','Navi Mumbai','Nerul','Buy','Residential','Apartment',3,3,1420,23500000,'Semi-furnished','Published','a6','tower-09',1,'Ready to move'),
('Family 2 BHK in a gated township','Amaltas Grove','Navi Mumbai','Kharghar','Buy','Residential','Apartment',2,2,980,11800000,'Unfurnished','Published','a6','tower-10',0,'Under construction'),
('Row house with a small garden','Palm Crescent','Navi Mumbai','Belapur','Buy','Residential','Villa',4,4,2350,38500000,'Semi-furnished','Published','a6','villa-13',0,'Ready to move'),
('3 BHK rental beside Mini Seashore','Seabird Residency','Navi Mumbai','Vashi','Rent','Residential','Apartment',3,3,1380,68000,'Semi-furnished','Published','a6','living-10',0,'Ready to move'),
('Warehouse-style office floor','Forge 21','Navi Mumbai','Vashi','Rent','Commercial','Office space',0,3,5200,390000,'Unfurnished','Published','a9','office-07',0,'Ready to move'),
('Hill-view 3 BHK off Ghodbunder Road','Rainwood Heights','Thane','Ghodbunder Road','Buy','Residential','Apartment',3,3,1290,18900000,'Semi-furnished','Published','a6','tower-01',1,'Under construction'),
('Ready 2 BHK near the highway junction','Copperleaf','Thane','Majiwada','Buy','Residential','Apartment',2,2,910,13600000,'Unfurnished','Published','a6','tower-13',0,'Ready to move'),
('Furnished 1 BHK with clubhouse access','Riverstone','Thane','Kolshet Road','Rent','Residential','Apartment',1,1,560,27500,'Fully furnished','Published','a7','living-07',0,'Ready to move'),
('Courtyard villa with plunge pool','Casa Neem','Pune','Koregaon Park','Buy','Residential','Villa',5,6,5400,142000000,'Fully furnished','Published','a5','villa-09',1,'Ready to move'),
('Modern 4 BHK villa on the Baner hill','Hillcrest Lane','Pune','Baner','Buy','Residential','Villa',4,5,3650,68500000,'Semi-furnished','Published','a5','villa-01',1,'Ready to move'),
('2 BHK minutes from the IT park','Bytewood','Pune','Hinjewadi','Buy','Residential','Apartment',2,2,1020,8900000,'Unfurnished','Published','a5','tower-12',0,'Under construction'),
('Sunlit 3 BHK near the river','Quayside','Pune','Kharadi','Buy','Residential','Apartment',3,3,1510,16400000,'Semi-furnished','Published','a5','living-11',0,'Ready to move'),
('Airport-side 1 BHK, fully furnished','Skylark','Pune','Viman Nagar','Rent','Residential','Apartment',1,1,610,29000,'Fully furnished','Published','a8','living-04',0,'Ready to move'),
('Quiet 2 BHK for families','Peepal Tree Homes','Pune','Kothrud','Rent','Residential','Apartment',2,2,1050,36000,'Semi-furnished','Published','a8','living-15',0,'Ready to move'),
('Tree-lined 3 BHK off 100 Feet Road','Jacaranda 12','Bengaluru','Indiranagar','Buy','Residential','Apartment',3,3,1820,42500000,'Fully furnished','Published','a4','living-03',1,'Ready to move'),
('Lakeside villa in a private enclave','Lotus Mere','Bengaluru','Whitefield','Buy','Residential','Villa',4,5,4200,79500000,'Semi-furnished','Published','a4','villa-04',1,'Ready to move'),
('Startup-ready office with meeting pods','Parallel 12','Bengaluru','Koramangala','Rent','Commercial','Office space',0,2,3400,475000,'Fully furnished','Published','a3','office-09',1,'Ready to move'),
('Minimal 2 BHK near Agara Lake','Slate & Stone','Bengaluru','HSR Layout','Rent','Residential','Apartment',2,2,1180,62000,'Semi-furnished','Published','a3','living-13',0,'Ready to move'),
('4 BHK duplex with skyline views','Northern Lights','Bengaluru','Hebbal','Buy','Residential','Apartment',4,4,2980,56500000,'Semi-furnished','Published','a3','tower-14',0,'Under construction'),
('Value 2 BHK on the tech corridor','Marigold Meadows','Bengaluru','Sarjapur Road','Buy','Residential','Apartment',2,2,1090,9800000,'Unfurnished','Published','a4','tower-06',0,'Under construction'),
('Boutique retail unit on the main road','Arcadia Corner','Bengaluru','MG Road','Rent','Commercial','Retail shop',0,1,900,240000,'Semi-furnished','Published','a3','retail-04',0,'Ready to move'),
('Independent house with front lawn','Gulmohar House','Delhi','Vasant Kunj','Buy','Residential','Villa',5,5,4800,158000000,'Semi-furnished','Published','a2','villa-06',1,'Ready to move'),
('Builder floor with private lift','Magnolia Floors','Delhi','Greater Kailash','Buy','Residential','Builder floor',4,4,2700,89000000,'Semi-furnished','Published','a2','living-09',0,'Ready to move'),
('Park-facing 3 BHK in Dwarka','Sector Green','Delhi','Dwarka','Buy','Residential','Apartment',3,2,1450,17500000,'Unfurnished','Published','a2','tower-03',0,'Ready to move'),
('Art-filled 2 BHK near Deer Park','The Print House','Delhi','Hauz Khas','Rent','Residential','Builder floor',2,2,1150,95000,'Fully furnished','Published','a2','living-12',1,'Ready to move'),
('Managed office suite, 18 desks','Colonnade','Delhi','Connaught Place','Rent','Commercial','Office space',0,1,1400,310000,'Fully furnished','Published','a2','office-06',0,'Ready to move'),
# not public
('Renovated 3 BHK near Linking Road','Hazel House','Mumbai','Bandra West','Buy','Residential','Apartment',3,3,1540,86500000,'Semi-furnished','Pending Approval','a1','living-02',0,'Ready to move'),
('Residential plot with road access','Plot 18, Hillside Layout','Pune','Hinjewadi','Buy','Residential','Plot',0,0,2400,7200000,'Unfurnished','Pending Approval','a5','plot-01',0,'Ready to move'),
('Serviced 1 BHK in Saket','Orchid Suites','Delhi','Saket','Rent','Residential','Apartment',1,1,640,48000,'Fully furnished','Pending Approval','a2','bed-03',0,'Ready to move'),
('2 BHK with study in Chembur','Mulberry Mews','Mumbai','Chembur','Buy','Residential','Apartment',2,2,940,21500000,'Unfurnished','Draft','a1','tower-15',0,'Under construction'),
('Office floor above the station','Junction House','Mumbai','Lower Parel','Rent','Commercial','Office space',0,2,1900,285000,'Unfurnished','Rejected','a1','office-04',0,'Ready to move'),
('3 BHK with sunset balcony','Driftwood','Mumbai','Juhu','Buy','Residential','Apartment',3,3,1600,72000000,'Semi-furnished','Sold','a1','living-06',0,'Ready to move'),
('Furnished 1 BHK near the promenade','Pebble','Mumbai','Worli','Rent','Residential','Apartment',1,1,580,72000,'Fully furnished','Rented','a1','bed-07',0,'Ready to move'),
('Older 2 BHK awaiting repairs','Teakwood','Mumbai','Andheri West','Rent','Residential','Apartment',2,1,780,55000,'Unfurnished','Inactive','a1','tower-16',0,'Ready to move'),
('Golf-view 4 BHK with staff room','Fairway House','Gurugram','Golf Course Road','Buy','Residential','Apartment',4,5,3400,128000000,'Semi-furnished','Published','a2','tower-08',1,'Ready to move'),
('Low-density 3 BHK near the clubhouse','Cedar Walk','Gurugram','Dwarka Expressway','Buy','Residential','Apartment',3,3,1780,27500000,'Unfurnished','Published','a2','tower-10',1,'Under construction'),
('Furnished 3 BHK for corporate families','Elm Court','Gurugram','Sector 65','Rent','Residential','Apartment',3,3,1950,135000,'Fully furnished','Published','a2','living-02',0,'Ready to move'),
('Grade A office near the metro','Axis Yard','Gurugram','Golf Course Road','Rent','Commercial','Office space',0,3,4200,680000,'Fully furnished','Published','a2','office-03',0,'Ready to move'),
('Riverside 3 BHK in a sports township','Fieldside','Noida','Sector 150','Buy','Residential','Apartment',3,3,1650,21000000,'Unfurnished','Published','a2','tower-13',0,'Under construction'),
('High-floor 4 BHK by the expressway','Skyline Terrace','Noida','Sector 94','Buy','Residential','Apartment',4,4,2650,58500000,'Semi-furnished','Published','a2','tower-14',1,'Ready to move')]
BUILD=[('Hiranandani',),('Lodha',),('Godrej Properties',),('Oberoi Realty',),('DLF',),('Sobha',),('Prestige Group',),('Brigade Group',),('Kolte-Patil',),('Rustomjee',),('M3M',),('Tata Housing',)]
slug=lambda n:n.lower().replace(' ','-')
BY={'Mumbai':['Lodha','Oberoi Realty','Hiranandani','Rustomjee','Godrej Properties','Tata Housing'],'Navi Mumbai':['Godrej Properties','Lodha'],'Thane':['Hiranandani','Lodha','Rustomjee'],'Pune':['Kolte-Patil','Godrej Properties','Lodha'],'Bengaluru':['Sobha','Prestige Group','Brigade Group'],'Delhi':['DLF','Godrej Properties'],'Gurugram':['DLF','Sobha','M3M'],'Noida':['Godrej Properties','Tata Housing']}
co={(c,n):(la,ln) for c,l in LOC.items() for n,la,ln in l}
used={};bn={}
def pick(k,n,i): return f'{k}-{(i%n)+1:02d}'
DESC={'Apartment':'The living room opens on to the balcony, so daylight reaches the dining area through most of the day. Bedrooms sit away from the main road and have built-in wardrobes.','Penthouse':'The home takes the full top floor, with a private lift lobby and a terrace deep enough for a dining table and planters. Ceilings are 11 feet in the main room.','Villa':'Living spaces are arranged around the garden, with bedrooms upstairs and a guest suite at ground level. There is covered parking for two cars.','Studio':'A single, well-planned room with a separate kitchenette, storage along one wall and a desk by the window.','Office space':'The floor plate is regular and column-light, with meeting rooms along the core and workstations by the windows. Reception and pantry are in place.','Retail shop':'Wide glass frontage at street level, a clear ceiling height of 13 feet and a rear service entrance. Suited to fashion, food or a clinic.','Builder floor':'A full floor with windows on three sides, a private lift landing and dedicated stilt parking.','Plot':'A level, rectangular plot with a compound wall on two sides and water and power connections at the boundary.'}
FAC=[('Metro or railway station','transit'),('International school','school'),('Multi-speciality hospital','hospital'),('Supermarket','shopping'),('Public park','park'),('Shopping mall','shopping'),('Bus depot','transit')]
props=[]
for i,(t,b,c,l,pu,ca,ty,bhk,ba,ar,pr,fu,st,ag,lead,fe,po) in enumerate(P):
    la,ln=co[(c,l)]; k=used.get((c,l),0); used[(c,l)]=k+1
    la+= [0.004,-0.005,0.008][k%3]+random.uniform(-.002,.002); ln+=random.uniform(0.0005,.005)
    if ca=='Commercial': g=[lead]+([pick('office',11,i+j*3) for j in range(4)] if ty=='Office space' else ['retail-01','retail-02','retail-03','retail-04'])
    elif ty=='Plot': g=[lead,'city-08','city-09']
    else:
        g=[lead,pick('living',15,i*2+3),pick('kitchen',12,i),pick('bed',10,i),pick('dining',8,i),pick('bath',8,i),pick('bed',10,i+4)]
        if ty=='Villa': g.insert(1,pick('villa',16,int(lead[-2:])+1))
    seen=[];[seen.append(x) for x in g if x not in seen]
    am=(random.sample(COM,6) if ca=='Commercial' else ['Water connection','Power connection','Road access'] if ty=='Plot' else BASE[:random.randint(3,5)]+random.sample(LUX,random.randint(2,4) if pr<2e7 else 6))
    pub=st=='Published'; k2=bn.get(c,0); bn[c]=k2+1; bld='hiranandani' if l=='Powai' else None if ty in('Villa','Builder floor','Plot') and i%3!=2 else slug(BY[c][k2%len(BY[c])])
    views=(random.randint(180,1500)+(900 if fe else 0)) if st in('Published','Sold','Rented','Inactive') else 0
    fl=random.randint(8,38)
    props.append(dict(id=f'p{i+1}',title=t,building=b,builderId=bld,city=c,locality=l,lat=round(la,5),lng=round(ln,5),purpose=pu,category=ca,type=ty,bhk=bhk,bathrooms=ba,area=ar,price=pr,deposit=pr*3 if pu=='Rent' else 0,maintenance=0 if ty=='Plot' else round(ar*random.choice([4,6,8])/100)*100,furnishing=fu,possession=po,facing=random.choice(['East','West','North-east','South-east','North']),floor=0 if ty in('Villa','Plot') else random.randint(2,fl),totalFloors=2 if ty=='Villa' else 0 if ty=='Plot' else fl,ageYears=0 if po!='Ready to move' or ty=='Plot' else random.randint(1,9),parking=0 if ty in('Studio','Plot') else 1 if pr<3e7 else 2,
      verified=pub and i%5!=3,featured=bool(fe),status=st,rejectionReason='Photos show another tenant’s branding. Please upload clean images of the floor and resubmit.' if st=='Rejected' else None,
      agentId=ag,images=[x+'.webp' for x in seen],amenities=am,description=f"{t} at {b}, {l}. {DESC[ty]} "+("Rent includes one parking bay; utilities are billed at actuals." if pu=='Rent' else "Loan-ready title documents are available to review at the site visit."),
      nearby=[dict(name=n,kind=kk,km=round(random.uniform(.3,4.2),1)) for n,kk in random.sample(FAC,5)],
      views=views,enquiries=max(0,round(views*random.uniform(.015,.035))),daysAgo=[2,9,1,4,20,6,3,12,15,33,5][i%11]+i//4 if pub else i%5+1))
out('properties',props)

PJ=[('Rainwood Heights','Hiranandani','Thane','Ghodbunder Road','tower-01','2 and 3 BHK',13900000,21500000,'December 2028','Under construction',412,58,'a6',['2 BHK|780–860 sq ft|₹1.39 Cr','3 BHK|1,180–1,290 sq ft|₹1.89 Cr','3 BHK Large|1,360 sq ft|₹2.15 Cr']),
('Northern Lights','Prestige Group','Bengaluru','Hebbal','tower-14','3 and 4 BHK',28500000,56500000,'June 2028','Under construction',268,44,'a3',['3 BHK|1,740 sq ft|₹2.85 Cr','4 BHK|2,420 sq ft|₹4.30 Cr','4 BHK Duplex|2,980 sq ft|₹5.65 Cr']),
('Amaltas Grove','Godrej Properties','Navi Mumbai','Kharghar','tower-10','1, 2 and 3 BHK',7600000,17800000,'March 2028','Under construction',640,71,'a6',['1 BHK|540 sq ft|₹76 L','2 BHK|980 sq ft|₹1.18 Cr','3 BHK|1,310 sq ft|₹1.78 Cr']),
('Bytewood','Kolte-Patil','Pune','Hinjewadi','tower-12','2 and 3 BHK',8900000,13400000,'September 2027','Under construction',356,82,'a5',['2 BHK|1,020 sq ft|₹89 L','3 BHK|1,390 sq ft|₹1.34 Cr']),
('Ashoka Commons','DLF','Delhi','Dwarka','villa-07','3 and 4 BHK floors',19500000,32000000,'December 2028','Newly launched',96,12,'a2',['3 BHK floor|1,480 sq ft|₹1.95 Cr','4 BHK floor|2,150 sq ft|₹3.20 Cr'])]
out('projects',[dict(id=f'j{i+1}',name=n,builderId=slug(d),city=c,locality=l,lat=co[(c,l)][0]+.006,lng=co[(c,l)][1]+.004,image=im+'.webp',images=[im+'.webp',pick('living',15,i*3)+'.webp',pick('kitchen',12,i*2)+'.webp',pick('bed',10,i*3)+'.webp',pick('villa',16,i*2+1)+'.webp'],configs=cf,priceFrom=a,priceTo=z,possession=po,stage=s,units=u,progress=pg,agentId=ag,units_=[dict(zip(('name','area','price'),x.split('|'))) for x in un],amenities=random.sample(LUX,8),active=True,about=f"{n} brings {u} homes to {l}, planned around a central green with parking kept below ground so the whole campus stays walkable.") for i,(n,d,c,l,im,cf,a,z,po,s,u,pg,ag,un) in enumerate(PJ)])

# A different building photo for each builder card. Stock photos, not the builders' real buildings.
BIMG={'hiranandani': 'tower-01', 'lodha': 'tower-02', 'godrej-properties': 'tower-09', 'oberoi-realty': 'tower-07', 'dlf': 'tower-03', 'sobha': 'tower-10', 'prestige-group': 'tower-14', 'brigade-group': 'tower-06', 'kolte-patil': 'tower-12', 'rustomjee': 'tower-04', 'm3m': 'tower-15', 'tata-housing': 'tower-13'}
out('builders',[dict(id=slug(n[0]),name=n[0],image=BIMG[slug(n[0])]+'.webp',active=True) for n in BUILD])
out('plans',[dict(id='p1',name='Starter',price=1499,listings=5,featured=0,features=['5 active listings','Clients matched by our team','Basic listing analytics'],active=True),dict(id='p2',name='Professional',price=3999,listings=20,featured=3,features=['20 active listings','3 featured placements','Enquiry and visit analytics','Priority approval queue'],active=True,popular=True),dict(id='p3',name='Premium',price=8999,listings=75,featured=10,features=['75 active listings','10 featured placements','Agency-level analytics','Dedicated account manager','Homepage agent spotlight'],active=True)])
pp={'p1':('Starter',1499),'p2':('Professional',3999),'p3':('Premium',8999)}
tx=[];n=1
for m in range(6):
    for a in agents:
        if a['planId'] and (m<4 or a['experience']>6):
            tx.append(dict(id=f'TXN-{4200+n}',agentId=a['id'],planId=a['planId'],plan=pp[a['planId']][0],amount=pp[a['planId']][1],daysAgo=m*30+random.randint(1,12),status='Failed' if n==9 else 'Refunded' if n==17 else 'Paid',method=random.choice(['UPI (demo)','Card (demo)','Net banking (demo)']))); n+=1
out('transactions',tx)

pub=[p for p in props if p['status']=='Published']; mine=[p for p in pub if p['agentId']=='a1']
MSG=['We would like to move in by next month. Please share the next steps.','Please confirm the maintenance charges and parking.','Is there room to negotiate? We can decide quickly.','We are a family of four looking for a quiet building.','I would like to see the home this weekend.','What is the earliest possession date?','Is the society pet-friendly?']
ST=['Meeting set','New','Broker assigned','Completed','Meeting set','In review','Broker assigned','Meeting set','New','Closed','Meeting set','Completed','Broker assigned','New','Meeting set','In review','Completed','Meeting set','Broker assigned','New','Meeting set','Closed','Completed','Broker assigned','Meeting set','In review']
T=['11:00','16:30','10:00','12:30','17:00','15:00'];enq=[];meet=[]
def ups(ref,s,ago,bname):
    u=[('system','all','Enquiry received.',ago)]; k=ST_ORDER.index(s)
    if k>=1: u.append(('admin','all','Our team is reviewing your requirement.',ago-60))
    if k>=2: u+=[('admin','staff',f'Shared with {bname}.',ago-150),('system','all','A broker has been matched to your enquiry.',ago-150)]
    if k>=3: u.append(('admin','all','Your meeting is set. Please check the date and time.',ago-260))
    if s=='Completed': u.append(('system','all','Meeting completed. Tell us if you want to go ahead.',max(30,ago-2000)))
    if s=='Closed': u=u[:2]+[('admin','all','Closed because the requirement changed.',ago-400)]
    return [dict(id=f'{ref}-{n}',by=b,audience=a,text=t,minsAgo=max(5,m)) for n,(b,a,t,m) in enumerate(u)]
ST_ORDER=['New','In review','Broker assigned','Meeting set','Completed','Closed']
nm={a['id']:a['name'] for a in agents}
for i,s in enumerate(ST):
    cu='c1' if i in(0,2,13) else f'c{(i*4)%14+2}'; p=mine[0] if i==0 else mine[(i//3)%len(mine)] if i%3==0 or i in(2,6) else pub[(i*5+3)%len(pub)]
    n=0
    while any(e['propertyId']==p['id'] and e['customerId']==cu for e in enq): n+=1;p=pub[(i*5+3+n)%len(pub)]
    ref=f'BD-{4101+i*7}'; ago=(i*17+2)*60+300; has=s in('Broker assigned','Meeting set','Completed'); st='Waiting' if s=='Broker assigned' and i!=2 else 'Accepted'
    enq.append(dict(id=f'e{i+1}',ref=ref,kind=p['purpose'],propertyId=p['id'],customerId=cu,name=C[int(cu[1:])-1],mobile=f'55550{(i*3711)%90000+10000}',message=MSG[i%7],status=s,brokerId=p['agentId'] if has else None,brokerState=st if has else None,declinedBy=[],updates=ups(ref,s,ago,nm[p['agentId']]),minsAgo=ago))
    if s in('Meeting set','Completed'): meet.append(dict(id=f's{len(meet)+1}',enquiryId=f'e{i+1}',propertyId=p['id'],customerId=cu,agentId=p['agentId'],inDays=-(i%6+2) if s=='Completed' else (1 if i==0 else i%6+1),time=T[(i+i//6)%6],mode='Video call' if i%5==4 else 'Property visit' if i%3 else 'Office meeting' if i else 'Property visit',place='Link shared by our team' if i%5==4 else f"Broker Dunia office, {p['city']}" if i and not i%3 else f"{p['building']}, {p['locality']}",status='Completed' if s=='Completed' else 'Scheduled' if i in(0,7,17) else 'Confirmed',note='' if i%3 else 'Please carry a photo ID for the gate.'))
out('enquiries',enq);out('meetings',meet)
out('reports',[dict(id='rp1',propertyId='p11',reason='Incorrect price or details',details='The carpet area looks smaller than listed.',status='Open',minsAgo=300),dict(id='rp2',propertyId='p25',reason='Misleading photos',details='The balcony in the photo is from another flat.',status='Open',minsAgo=1500),dict(id='rp3',propertyId='p19',reason='Already sold or rented',details='I was told it is gone.',status='Resolved',resolution='Broker confirmed it is still available.',minsAgo=9000)])
out('notifications',[dict(id='n1',to='c1',title='Your meeting is set',body='Please confirm the date and time.',href='/account/enquiries',kind='meeting',minsAgo=95,read=False),dict(id='n2',to='c1',title='New homes in Bandra West',body='2 new listings match your saved search.',href='/search?city=Mumbai&q=Bandra+West&purpose=Buy',kind='listing',minsAgo=1300,read=True),dict(id='n3',to='a1',title='Listing rejected',body='Office floor above the station needs new photos.',href='/broker/properties?status=Rejected',kind='listing',minsAgo=700,read=False),dict(id='n4',to='a1',title='New client from admin',body='Please accept or decline.',href='/broker/clients',kind='enquiry',minsAgo=60,read=False),dict(id='n5',to='admin',title='4 new enquiries',body='Review them and choose a broker.',href='/admin/enquiries',kind='enquiry',minsAgo=40,read=False),dict(id='n6',to='admin',title='3 listings waiting for approval',body='The oldest was submitted 3 days ago.',href='/admin/approvals',kind='listing',minsAgo=180,read=False),dict(id='n7',to='admin',title='2 brokers waiting for verification',body='Prakash Shetty and Zoya Ansari submitted documents.',href='/admin/verification',kind='account',minsAgo=900,read=False)])
out('categories',[dict(id=f't{i+1}',name=n,group=g,active=True) for i,(n,g) in enumerate([('Apartment','Residential'),('Villa','Residential'),('Builder floor','Residential'),('Penthouse','Residential'),('Studio','Residential'),('Plot','Residential'),('Office space','Commercial'),('Retail shop','Commercial')])])
out('content',dict(heroTitle='Find a home that fits your day',heroText='Verified homes and offices across eight cities. Tell us what you like, and our team arranges the meeting.',announcement='',pages=[
dict(slug='about',title='About Broker Dunia',body='Broker Dunia helps buyers, renters and owners through one simple step: an enquiry.\n\nOur team reads every enquiry, picks a broker who knows the area, and sets up the meeting for you.\n\nThis is a design prototype. People, listings and prices shown here are samples.'),
dict(slug='help',title='Help and support',body='To ask about a home, open it and fill the enquiry form.\n\nYou get a reference number that starts with BD. Use it with the last four digits of your mobile number on the Track enquiry page.\n\nIf a listing looks wrong, use Report on that page and our team will review it.'),
dict(slug='safety',title='Staying safe',body='Do not pay a token amount before you have seen the property and checked the documents.\n\nYour mobile number is seen only by our admin team. Brokers receive your name and requirement, not your number.\n\nMeetings are always arranged by our team.'),
dict(slug='privacy',title='Privacy',body='This prototype stores its data only in your own browser. Nothing is sent to a server.\n\nUse Reset demo in the bar at the top of the page to clear everything.'),
dict(slug='terms',title='Terms of use',body='This is a prototype for demonstration. Listings, builders, payments and verification are simulated and carry no legal effect. Builder names are used as examples only and do not mean these builders are offering the homes shown.')]))
daily={}
for a in agents:
    b=sum(p['views'] for p in props if p['agentId']==a['id'])/45
    daily[a['id']]=[dict(v=max(0,round(b*(.75+.02*d+(.25 if d%7 in(5,6) else 0)+random.uniform(-.15,.15)))),e=max(0,round(b*.024+random.uniform(-.8,1.2)))) for d in range(30)]
out('analytics',daily)
print(len(props),len(pub),len(enq),len(meet))
