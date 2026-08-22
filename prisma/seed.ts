import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client.ts";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL! });
const prisma = new PrismaClient({ adapter });

const PASSWORD = "$2b$10$oRp0.O/KPb2UOB9JFB/VkOwGxJ089bsV5ViT//3e7vjH.0SIEVnv2"; // "password123"

type OrgSeed = {
  name: string;
  logo: string;
  description: string;
  website: string;
  phone: string;
  email: string;
  country: string;
  countryCode: string;
  state: string;
  city: string;
  address: string;
  lat: number;
  lng: number;
  employees: number;
  foundedAt: Date;
  branches: {
    name: string;
    country: string;
    countryCode: string;
    state: string;
    city: string;
    address: string;
    lat: number;
    lng: number;
    responsibleName: string;
    responsibleRole: string;
    phone: string;
    email: string;
    schedule: string;
  }[];
  relatedTo?: string[];
};

const SEED: OrgSeed[] = [
  {
    name: "NovaTech Solutions",
    logo: "⚡",
    description:
      "Líder latinoamericano en desarrollo de software, inteligencia artificial y soluciones cloud para la banca y el sector público.",
    website: "https://novatech.example.com",
    phone: "+57 601 555 0101",
    email: "contacto@novatech.example.com",
    country: "Colombia",
    countryCode: "COL",
    state: "Cundinamarca",
    city: "Bogotá",
    address: "Cra 7 # 71-21, Edificio Torre N",
    lat: 4.711,
    lng: -74.0721,
    employees: 1280,
    foundedAt: new Date("2008-04-15"),
    relatedTo: ["Andes Mining Group"],
    branches: [
      {
        name: "NovaTech Medellín",
        country: "Colombia", countryCode: "COL", state: "Antioquia", city: "Medellín", address: "Calle 10 # 41-12", lat: 6.2442, lng: -75.5812,
        responsibleName: "Carolina Restrepo", responsibleRole: "Gerente Regional", phone: "+57 604 555 0102", email: "medellin@novatech.example.com", schedule: "Lun-Vie 8:00-18:00",
      },
      {
        name: "NovaTech Cali",
        country: "Colombia", countryCode: "COL", state: "Valle del Cauca", city: "Cali", address: "Av. 6N # 25-40", lat: 3.4516, lng: -76.532,
        responsibleName: "Jorge Herrera", responsibleRole: "Gerente de Operaciones", phone: "+57 602 555 0103", email: "cali@novatech.example.com", schedule: "Lun-Vie 8:00-18:00",
      },
      {
        name: "NovaTech Barranquilla",
        country: "Colombia", countryCode: "COL", state: "Atlántico", city: "Barranquilla", address: "Cra 53 # 79-14", lat: 10.9685, lng: -74.7813,
        responsibleName: "Laura Martínez", responsibleRole: "Jefa de Sucursal", phone: "+57 605 555 0104", email: "barranquilla@novatech.example.com", schedule: "Lun-Vie 8:00-17:00",
      },
      {
        name: "NovaTech México",
        country: "Mexico", countryCode: "MEX", state: "CDMX", city: "Ciudad de México", address: "Av. Reforma 222, Piso 18", lat: 19.4326, lng: -99.1332,
        responsibleName: "Alejandro Ruiz", responsibleRole: "Director LATAM Norte", phone: "+52 55 5550 0105", email: "mexico@novatech.example.com", schedule: "Lun-Vie 9:00-18:00",
      },
      {
        name: "NovaTech Madrid",
        country: "Spain", countryCode: "ESP", state: "Madrid", city: "Madrid", address: "Paseo de la Castellana 95", lat: 40.4168, lng: -3.7038,
        responsibleName: "Sofía Navarro", responsibleRole: "Directora Europa", phone: "+34 910 555 0106", email: "madrid@novatech.example.com", schedule: "Lun-Vie 9:00-18:00",
      },
    ],
  },
  {
    name: "Andes Mining Group",
    logo: "⛰️",
    description:
      "Conglomerado minero con operaciones de cobre y litio en la cordillera de los Andes, comprometido con la minería responsable.",
    website: "https://andesmining.example.com",
    phone: "+56 2 2555 0201",
    email: "info@andesmining.example.com",
    country: "Chile",
    countryCode: "CHL",
    state: "Región Metropolitana",
    city: "Santiago",
    address: "Av. Apoquindo 4501, Las Condes",
    lat: -33.4489,
    lng: -70.6693,
    employees: 3400,
    foundedAt: new Date("1995-01-10"),
    branches: [
      {
        name: "Andes Antofagasta",
        country: "Chile", countryCode: "CHL", state: "Antofagasta", city: "Antofagasta", address: "Av. Argentina 350", lat: -23.6509, lng: -70.3975,
        responsibleName: "Rodrigo Salazar", responsibleRole: "Superintendente", phone: "+56 55 2555 0202", email: "antofagasta@andesmining.example.com", schedule: "Lun-Sáb 7:00-19:00",
      },
      {
        name: "Andes La Serena",
        country: "Chile", countryCode: "CHL", state: "Coquimbo", city: "La Serena", address: "Av. del Mar 1200", lat: -29.9027, lng: -71.2519,
        responsibleName: "María Torres", responsibleRole: "Gerente Planta", phone: "+56 51 2555 0203", email: "laserena@andesmining.example.com", schedule: "Lun-Vie 7:30-17:30",
      },
      {
        name: "Andes Lima",
        country: "Peru", countryCode: "PER", state: "Lima", city: "Lima", address: "Av. Javier Prado Este 650", lat: -12.0464, lng: -77.0428,
        responsibleName: "César Quispe", responsibleRole: "Gerente Perú", phone: "+51 1 555 0204", email: "lima@andesmining.example.com", schedule: "Lun-Vie 8:00-18:00",
      },
    ],
  },
  {
    name: "Pacific Tech Ventures",
    logo: "🌉",
    description:
      "Fondo y laboratorio de innovación tecnológica enfocado en startups de deep-tech, ciberseguridad y computación cuántica.",
    website: "https://pacificventures.example.com",
    phone: "+1 415 555 0301",
    email: "hello@pacificventures.example.com",
    country: "United States of America",
    countryCode: "USA",
    state: "California",
    city: "San Francisco",
    address: "500 Market Street, Suite 2100",
    lat: 37.7749,
    lng: -122.4194,
    employees: 420,
    foundedAt: new Date("2012-09-01"),
    relatedTo: ["Kansai Robotics", "Indus AI Labs"],
    branches: [
      {
        name: "PTV New York",
        country: "United States of America", countryCode: "USA", state: "New York", city: "New York", address: "350 5th Avenue", lat: 40.7128, lng: -74.006,
        responsibleName: "Dana Whitfield", responsibleRole: "Managing Director", phone: "+1 212 555 0302", email: "ny@ptv.example.com", schedule: "Mon-Fri 9:00-18:00",
      },
      {
        name: "PTV Austin",
        country: "United States of America", countryCode: "USA", state: "Texas", city: "Austin", address: "200 Congress Ave", lat: 30.2672, lng: -97.7431,
        responsibleName: "Marcus Lee", responsibleRole: "VP Engineering", phone: "+1 512 555 0303", email: "austin@ptv.example.com", schedule: "Mon-Fri 9:00-18:00",
      },
      {
        name: "PTV Seattle",
        country: "United States of America", countryCode: "USA", state: "Washington", city: "Seattle", address: "701 Pike Street", lat: 47.6062, lng: -122.3321,
        responsibleName: "Priya Raman", responsibleRole: "Principal Scientist", phone: "+1 206 555 0304", email: "seattle@ptv.example.com", schedule: "Mon-Fri 9:00-18:00",
      },
      {
        name: "PTV London",
        country: "United Kingdom", countryCode: "GBR", state: "England", city: "London", address: "12 King William Street", lat: 51.5074, lng: -0.1278,
        responsibleName: "Oliver Grant", responsibleRole: "Director Europe", phone: "+44 20 7555 0305", email: "london@ptv.example.com", schedule: "Mon-Fri 9:00-17:30",
      },
      {
        name: "PTV Tokyo",
        country: "Japan", countryCode: "JPN", state: "Tokyo", city: "Tokyo", address: "Marunouchi 2-4-1", lat: 35.6762, lng: 139.6503,
        responsibleName: "Yuki Tanaka", responsibleRole: "Head of APAC", phone: "+81 3 5550 0306", email: "tokyo@ptv.example.com", schedule: "Mon-Fri 9:00-18:00",
      },
    ],
  },
  {
    name: "Kansai Robotics",
    logo: "🤖",
    description:
      "Fabricante de robótica industrial y autopartes de precisión con plantas automatizadas de clase mundial.",
    website: "https://kansairobotics.example.com",
    phone: "+81 6 5550 0401",
    email: "sales@kansairobotics.example.com",
    country: "Japan",
    countryCode: "JPN",
    state: "Osaka",
    city: "Osaka",
    address: "Umeda Sky Building, 1-1-88",
    lat: 34.6937,
    lng: 135.5023,
    employees: 2600,
    foundedAt: new Date("1987-06-20"),
    branches: [
      {
        name: "Kansai Nagoya",
        country: "Japan", countryCode: "JPN", state: "Aichi", city: "Nagoya", address: "Sakae 3-15-1", lat: 35.1815, lng: 136.9066,
        responsibleName: "Haruto Suzuki", responsibleRole: "Plant Manager", phone: "+81 52 555 0402", email: "nagoya@kansai.example.com", schedule: "Mon-Fri 8:00-17:00",
      },
      {
        name: "Kansai Fukuoka",
        country: "Japan", countryCode: "JPN", state: "Fukuoka", city: "Fukuoka", address: "Tenjin 1-8-1", lat: 33.5904, lng: 130.4017,
        responsibleName: "Aiko Yamada", responsibleRole: "Operations Lead", phone: "+81 92 555 0403", email: "fukuoka@kansai.example.com", schedule: "Mon-Fri 8:00-17:00",
      },
      {
        name: "Kansai Singapur",
        country: "Singapore", countryCode: "SGP", state: "Central", city: "Singapore", address: "Raffles Place 9", lat: 1.3521, lng: 103.8198,
        responsibleName: "Wei Ming Chan", responsibleRole: "APAC Director", phone: "+65 6555 0404", email: "sg@kansai.example.com", schedule: "Mon-Fri 9:00-18:00",
      },
    ],
  },
  {
    name: "Indus AI Labs",
    logo: "🧠",
    description:
      "Centro de investigación en inteligencia artificial y modelos de lenguaje para salud y agricultura en mercados emergentes.",
    website: "https://indusai.example.com",
    phone: "+91 80 555 0501",
    email: "hello@indusai.example.com",
    country: "India",
    countryCode: "IND",
    state: "Karnataka",
    city: "Bengaluru",
    address: "Outer Ring Road, Manyata Tech Park",
    lat: 12.9716,
    lng: 77.5946,
    employees: 1850,
    foundedAt: new Date("2016-11-05"),
    branches: [
      {
        name: "Indus Mumbai",
        country: "India", countryCode: "IND", state: "Maharashtra", city: "Mumbai", address: "BKC, Bandra East", lat: 19.076, lng: 72.8777,
        responsibleName: "Ananya Iyer", responsibleRole: "Research Lead", phone: "+91 22 555 0502", email: "mumbai@indusai.example.com", schedule: "Mon-Fri 9:00-18:00",
      },
      {
        name: "Indus Hyderabad",
        country: "India", countryCode: "IND", state: "Telangana", city: "Hyderabad", address: "HITEC City, Madhapur", lat: 17.385, lng: 78.4867,
        responsibleName: "Rahul Nair", responsibleRole: "Lab Director", phone: "+91 40 555 0503", email: "hyderabad@indusai.example.com", schedule: "Mon-Fri 9:00-18:00",
      },
      {
        name: "Indus New Delhi",
        country: "India", countryCode: "IND", state: "Delhi", city: "New Delhi", address: "Connaught Place, Block B", lat: 28.6139, lng: 77.209,
        responsibleName: "Kavita Sharma", responsibleRole: "Policy Lead", phone: "+91 11 555 0504", email: "delhi@indusai.example.com", schedule: "Mon-Fri 9:30-18:00",
      },
    ],
  },
  {
    name: "Amazonas Logística",
    logo: "🚚",
    description:
      "Red de distribución y logística multimodal que conecta Brasil con el resto de América Latina.",
    website: "https://amazonaslog.example.com",
    phone: "+55 11 5550 0601",
    email: "operacoes@amazonaslog.example.com",
    country: "Brazil",
    countryCode: "BRA",
    state: "São Paulo",
    city: "São Paulo",
    address: "Av. Paulista 1578",
    lat: -23.5505,
    lng: -46.6333,
    employees: 5100,
    foundedAt: new Date("2001-03-12"),
    branches: [
      {
        name: "Amazonas Río de Janeiro",
        country: "Brazil", countryCode: "BRA", state: "RJ", city: "Rio de Janeiro", address: "Av. Rio Branco 156", lat: -22.9068, lng: -43.1729,
        responsibleName: "Pedro Alves", responsibleRole: "Gerente Regional", phone: "+55 21 5550 0602", email: "rio@amazonaslog.example.com", schedule: "Lun-Sáb 6:00-20:00",
      },
      {
        name: "Amazonas Curitiba",
        country: "Brazil", countryCode: "BRA", state: "PR", city: "Curitiba", address: "Rua XV de Novembro 800", lat: -25.4284, lng: -49.2733,
        responsibleName: "Fernanda Costa", responsibleRole: "Gerente Logística", phone: "+55 41 5550 0603", email: "curitiba@amazonaslog.example.com", schedule: "Lun-Vie 7:00-19:00",
      },
      {
        name: "Amazonas Belo Horizonte",
        country: "Brazil", countryCode: "BRA", state: "MG", city: "Belo Horizonte", address: "Av. Afonso Pena 1200", lat: -19.9167, lng: -43.9345,
        responsibleName: "Lucas Moreira", responsibleRole: "Supervisor Centro", phone: "+55 31 5550 0604", email: "bh@amazonaslog.example.com", schedule: "Lun-Vie 7:00-19:00",
      },
      {
        name: "Amazonas Buenos Aires",
        country: "Argentina", countryCode: "ARG", state: "Buenos Aires", city: "Buenos Aires", address: "Av. Corrientes 1300", lat: -34.6037, lng: -58.3816,
        responsibleName: "Elena Rodríguez", responsibleRole: "Gerente Argentina", phone: "+54 11 5550 0605", email: "buenosaires@amazonaslog.example.com", schedule: "Lun-Vie 8:00-18:00",
      },
    ],
  },
  {
    name: "Atlas Financial Group",
    logo: "🏛️",
    description:
      "Grupo bancario y de inversión con presencia en 14 países, especializado en banca corporativa y sostenible.",
    website: "https://atlasfin.example.com",
    phone: "+41 44 555 0701",
    email: "office@atlasfin.example.com",
    country: "Switzerland",
    countryCode: "CHE",
    state: "Zürich",
    city: "Zurich",
    address: "Bahnhofstrasse 45",
    lat: 47.3769,
    lng: 8.5417,
    employees: 8900,
    foundedAt: new Date("1962-01-01"),
    relatedTo: ["Nordic Fintech Partners"],
    branches: [
      {
        name: "Atlas Ginebra",
        country: "Switzerland", countryCode: "CHE", state: "Genève", city: "Geneva", address: "Rue du Rhône 120", lat: 46.2044, lng: 6.1432,
        responsibleName: "Jean-Pierre Blanc", responsibleRole: "Director", phone: "+41 22 555 0702", email: "geneva@atlasfin.example.com", schedule: "Mon-Fri 9:00-17:30",
      },
      {
        name: "Atlas Basilea",
        country: "Switzerland", countryCode: "CHE", state: "Basel-Stadt", city: "Basel", address: "Aeschenplatz 3", lat: 47.5596, lng: 7.5886,
        responsibleName: "Katharina Weber", responsibleRole: "Head of Wealth", phone: "+41 61 555 0703", email: "basel@atlasfin.example.com", schedule: "Mon-Fri 9:00-17:30",
      },
      {
        name: "Atlas Milán",
        country: "Italy", countryCode: "ITA", state: "Lombardia", city: "Milan", address: "Via Monte Napoleone 8", lat: 45.4642, lng: 9.19,
        responsibleName: "Marco Ricci", responsibleRole: "Country Head", phone: "+39 02 555 0704", email: "milan@atlasfin.example.com", schedule: "Lun-Ven 9:00-17:30",
      },
      {
        name: "Atlas Viena",
        country: "Austria", countryCode: "AUT", state: "Wien", city: "Vienna", address: "Ringstrasse 12", lat: 48.2082, lng: 16.3738,
        responsibleName: "Anna Schmidt", responsibleRole: "Managing Director", phone: "+43 1 555 0705", email: "vienna@atlasfin.example.com", schedule: "Mon-Fri 9:00-17:00",
      },
    ],
  },
  {
    name: "Nordic Fintech Partners",
    logo: "❄️",
    description:
      "Compañía nórdica de pagos digitales, open banking y finanzas embebidas para el mercado europeo.",
    website: "https://nordicfin.example.com",
    phone: "+46 8 555 0801",
    email: "team@nordicfin.example.com",
    country: "Sweden",
    countryCode: "SWE",
    state: "Stockholm",
    city: "Stockholm",
    address: "Kungsgatan 55",
    lat: 59.3293,
    lng: 18.0686,
    employees: 780,
    foundedAt: new Date("2018-05-30"),
    branches: [
      {
        name: "Nordic Gotemburgo",
        country: "Sweden", countryCode: "SWE", state: "Västra Götaland", city: "Gothenburg", address: "Linnégatan 21", lat: 57.7089, lng: 11.9746,
        responsibleName: "Erik Lindberg", responsibleRole: "Product Lead", phone: "+46 31 555 0802", email: "gothenburg@nordicfin.example.com", schedule: "Mon-Fri 9:00-17:00",
      },
      {
        name: "Nordic Malmö",
        country: "Sweden", countryCode: "SWE", state: "Skåne", city: "Malmö", address: "Södergatan 8", lat: 55.6048, lng: 13.0038,
        responsibleName: "Maja Nilsson", responsibleRole: "Ops Manager", phone: "+46 40 555 0803", email: "malmo@nordicfin.example.com", schedule: "Mon-Fri 9:00-17:00",
      },
      {
        name: "Nordic Oslo",
        country: "Norway", countryCode: "NOR", state: "Oslo", city: "Oslo", address: "Karl Johans gate 27", lat: 59.9139, lng: 10.7522,
        responsibleName: "Lars Solberg", responsibleRole: "Country Manager", phone: "+47 22 555 0804", email: "oslo@nordicfin.example.com", schedule: "Mon-Fri 8:00-16:30",
      },
      {
        name: "Nordic Helsinki",
        country: "Finland", countryCode: "FIN", state: "Uusimaa", city: "Helsinki", address: "Aleksanterinkatu 15", lat: 60.1699, lng: 24.9384,
        responsibleName: "Sanna Virtanen", responsibleRole: "Compliance Lead", phone: "+358 9 555 0805", email: "helsinki@nordicfin.example.com", schedule: "Mon-Fri 9:00-17:00",
      },
    ],
  },
  {
    name: "Azteca Foods",
    logo: "🌮",
    description:
      "Productora de alimentos procesados y bebidas con una de las redes de distribución más grandes de Norteamérica.",
    website: "https://aztecafoods.example.com",
    phone: "+52 55 5550 0901",
    email: "hola@aztecafoods.example.com",
    country: "Mexico",
    countryCode: "MEX",
    state: "CDMX",
    city: "Mexico City",
    address: "Av. Insurgentes Sur 1377",
    lat: 19.4326,
    lng: -99.1332,
    employees: 12400,
    foundedAt: new Date("1975-08-18"),
    branches: [
      {
        name: "Azteca Guadalajara",
        country: "Mexico", countryCode: "MEX", state: "Jalisco", city: "Guadalajara", address: "Av. Vallarta 1300", lat: 20.6597, lng: -103.3496,
        responsibleName: "Gabriela Ríos", responsibleRole: "Gerente Planta", phone: "+52 33 5550 0902", email: "gdl@aztecafoods.example.com", schedule: "Lun-Sáb 6:00-18:00",
      },
      {
        name: "Azteca Monterrey",
        country: "Mexico", countryCode: "MEX", state: "Nuevo León", city: "Monterrey", address: "Av. Constitución 400", lat: 25.6866, lng: -100.3161,
        responsibleName: "Héctor Garza", responsibleRole: "Director Norte", phone: "+52 81 5550 0903", email: "mty@aztecafoods.example.com", schedule: "Lun-Vie 8:00-18:00",
      },
      {
        name: "Azteca Puebla",
        country: "Mexico", countryCode: "MEX", state: "Puebla", city: "Puebla", address: "Blvd. Atlixco 2200", lat: 19.0414, lng: -98.2063,
        responsibleName: "Diana Fuentes", responsibleRole: "Jefa de Sucursal", phone: "+52 22 5550 0904", email: "puebla@aztecafoods.example.com", schedule: "Lun-Vie 8:00-17:00",
      },
      {
        name: "Azteca Los Ángeles",
        country: "United States of America", countryCode: "USA", state: "California", city: "Los Angeles", address: "701 S Grand Ave", lat: 34.0522, lng: -118.2437,
        responsibleName: "Miguel Ángel Soto", responsibleRole: "VP US Operations", phone: "+1 213 555 0905", email: "la@aztecafoods.example.com", schedule: "Mon-Fri 8:00-17:00",
      },
    ],
  },
  {
    name: "Sahara Solar Initiative",
    logo: "☀️",
    description:
      "Desarrolladora de parques solares y proyectos de energía renovable en el norte de África.",
    website: "https://saharasolar.example.com",
    phone: "+212 522 555 1001",
    email: "contact@saharasolar.example.com",
    country: "Morocco",
    countryCode: "MAR",
    state: "Casablanca-Settat",
    city: "Casablanca",
    address: "Boulevard de la Corniche 25",
    lat: 33.5731,
    lng: -7.5898,
    employees: 950,
    foundedAt: new Date("2013-02-14"),
    branches: [
      {
        name: "Sahara Rabat",
        country: "Morocco", countryCode: "MAR", state: "Rabat-Salé", city: "Rabat", address: "Avenue Mohammed V 88", lat: 34.0209, lng: -6.8416,
        responsibleName: "Yasmine El Amrani", responsibleRole: "Gerente Comercial", phone: "+212 537 555 1002", email: "rabat@saharasolar.example.com", schedule: "Lun-Ven 8:30-17:30",
      },
      {
        name: "Sahara Marrakech",
        country: "Morocco", countryCode: "MAR", state: "Marrakech-Safi", city: "Marrakech", address: "Avenue Gueliz 12", lat: 31.6295, lng: -7.9811,
        responsibleName: "Omar Benjelloun", responsibleRole: "Director Proyectos", phone: "+212 524 555 1003", email: "marrakech@saharasolar.example.com", schedule: "Lun-Ven 8:00-17:00",
      },
      {
        name: "Sahara Tánger",
        country: "Morocco", countryCode: "MAR", state: "Tanger-Tétouan", city: "Tangier", address: "Avenue des FAR 5", lat: 35.7595, lng: -5.834,
        responsibleName: "Salma Idrissi", responsibleRole: "Gerente Operaciones", phone: "+212 539 555 1004", email: "tanger@saharasolar.example.com", schedule: "Lun-Ven 8:00-17:00",
      },
    ],
  },
  {
    name: "Savanna Energy East Africa",
    logo: "🦁",
    description:
      "Empresa de energía y micro-redes solares que impulsa electrificación rural en África Oriental.",
    website: "https://savannaenergy.example.com",
    phone: "+254 20 555 1101",
    email: "info@savannaenergy.example.com",
    country: "Kenya",
    countryCode: "KEN",
    state: "Nairobi County",
    city: "Nairobi",
    address: "Mama Ngina Street 8",
    lat: -1.2921,
    lng: 36.8219,
    employees: 620,
    foundedAt: new Date("2015-10-01"),
    branches: [
      {
        name: "Savanna Mombasa",
        country: "Kenya", countryCode: "KEN", state: "Mombasa County", city: "Mombasa", address: "Moi Avenue 44", lat: -4.0435, lng: 39.6682,
        responsibleName: "Grace Wanjiru", responsibleRole: "Branch Manager", phone: "+254 41 555 1102", email: "mombasa@savannaenergy.example.com", schedule: "Mon-Sat 8:00-17:00",
      },
      {
        name: "Savanna Kampala",
        country: "Uganda", countryCode: "UGA", state: "Central Region", city: "Kampala", address: "Kampala Road 15", lat: 0.3476, lng: 32.5825,
        responsibleName: "Joseph Okello", responsibleRole: "Country Lead Uganda", phone: "+256 41 555 1103", email: "kampala@savannaenergy.example.com", schedule: "Mon-Fri 8:30-17:00",
      },
      {
        name: "Savanna Dar es Salaam",
        country: "Tanzania", countryCode: "TZA", state: "Dar es Salaam", city: "Dar es Salaam", address: "Samora Avenue 32", lat: -6.7924, lng: 39.2083,
        responsibleName: "Neema Mwangi", responsibleRole: "Operations Director", phone: "+255 22 555 1104", email: "dar@savannaenergy.example.com", schedule: "Mon-Fri 8:00-17:00",
      },
    ],
  },
  {
    name: "Rheinwerk Manufacturing",
    logo: "⚙️",
    description:
      "Ingeniería y manufactura alemana de precisión: maquinaria industrial, robótica y sistemas de automatización.",
    website: "https://rheinwerk.example.com",
    phone: "+49 30 555 1201",
    email: "vertrieb@rheinwerk.example.com",
    country: "Germany",
    countryCode: "DEU",
    state: "Berlin",
    city: "Berlin",
    address: "Unter den Linden 77",
    lat: 52.52,
    lng: 13.405,
    employees: 7300,
    foundedAt: new Date("1954-04-01"),
    branches: [
      {
        name: "Rheinwerk Múnich",
        country: "Germany", countryCode: "DEU", state: "Bayern", city: "Munich", address: "Maximilianstrasse 36", lat: 48.1351, lng: 11.582,
        responsibleName: "Thomas Brandt", responsibleRole: "Werkleiter", phone: "+49 89 555 1202", email: "munich@rheinwerk.example.com", schedule: "Mo-Fr 7:00-16:00",
      },
      {
        name: "Rheinwerk Hamburgo",
        country: "Germany", countryCode: "DEU", state: "Hamburg", city: "Hamburg", address: "Jungfernstieg 10", lat: 53.5511, lng: 9.9937,
        responsibleName: "Sabine Krüger", responsibleRole: "Vertriebsleiterin", phone: "+49 40 555 1203", email: "hamburg@rheinwerk.example.com", schedule: "Mo-Fr 8:00-17:00",
      },
      {
        name: "Rheinwerk Fráncfort",
        country: "Germany", countryCode: "DEU", state: "Hessen", city: "Frankfurt", address: "Bockenheimer Landstrasse 98", lat: 50.1109, lng: 8.6821,
        responsibleName: "Jürgen Schneider", responsibleRole: "Finance Director", phone: "+49 69 555 1204", email: "frankfurt@rheinwerk.example.com", schedule: "Mo-Fr 8:00-17:00",
      },
      {
        name: "Rheinwerk Praga",
        country: "Czechia", countryCode: "CZE", state: "Praha", city: "Prague", address: "Václavské náměstí 45", lat: 50.0755, lng: 14.4378,
        responsibleName: "Petr Novák", responsibleRole: "Country Manager", phone: "+420 2 555 1205", email: "prague@rheinwerk.example.com", schedule: "Po-Pá 8:00-16:30",
      },
    ],
  },
  {
    name: "Cape Analytics",
    logo: "📊",
    description:
      "Consultora de análisis de datos, geointeligencia y transformación digital con foco en África Austral.",
    website: "https://capeanalytics.example.com",
    phone: "+27 11 555 1301",
    email: "info@capeanalytics.example.com",
    country: "South Africa",
    countryCode: "ZAF",
    state: "Gauteng",
    city: "Johannesburg",
    address: "Sandton City, 5th Street 115",
    lat: -26.2041,
    lng: 28.0473,
    employees: 540,
    foundedAt: new Date("2011-07-11"),
    branches: [
      {
        name: "Cape Ciudad del Cabo",
        country: "South Africa", countryCode: "ZAF", state: "Western Cape", city: "Cape Town", address: "Long Street 62", lat: -33.9249, lng: 18.4241,
        responsibleName: "Thabo Mbeki", responsibleRole: "Regional Director", phone: "+27 21 555 1302", email: "capetown@capeanalytics.example.com", schedule: "Mon-Fri 8:00-17:00",
      },
      {
        name: "Cape Durban",
        country: "South Africa", countryCode: "ZAF", state: "KwaZulu-Natal", city: "Durban", address: "West Street 70", lat: -29.8587, lng: 31.0218,
        responsibleName: "Naledi Mokoena", responsibleRole: "Branch Manager", phone: "+27 31 555 1303", email: "durban@capeanalytics.example.com", schedule: "Mon-Fri 8:00-17:00",
      },
    ],
  },
  {
    name: "Reef Digital",
    logo: "🐠",
    description:
      "Plataforma tecnológica oceánica: monitoreo de arrecifes, sensores IoT y servicios cloud para la industria marina.",
    website: "https://reefdigital.example.com",
    phone: "+61 2 5550 1401",
    email: "hello@reefdigital.example.com",
    country: "Australia",
    countryCode: "AUS",
    state: "New South Wales",
    city: "Sydney",
    address: "George Street 200",
    lat: -33.8688,
    lng: 151.2093,
    employees: 460,
    foundedAt: new Date("2019-01-25"),
    branches: [
      {
        name: "Reef Melbourne",
        country: "Australia", countryCode: "AUS", state: "Victoria", city: "Melbourne", address: "Collins Street 88", lat: -37.8136, lng: 144.9631,
        responsibleName: "Charlotte Webb", responsibleRole: "Engineering Lead", phone: "+61 3 5550 1402", email: "melbourne@reefdigital.example.com", schedule: "Mon-Fri 9:00-17:30",
      },
      {
        name: "Reef Brisbane",
        country: "Australia", countryCode: "AUS", state: "Queensland", city: "Brisbane", address: "Queen Street 300", lat: -27.4698, lng: 153.0251,
        responsibleName: "Jack Thompson", responsibleRole: "Field Ops Manager", phone: "+61 7 5550 1403", email: "brisbane@reefdigital.example.com", schedule: "Mon-Fri 8:00-17:00",
      },
      {
        name: "Reef Perth",
        country: "Australia", countryCode: "AUS", state: "Western Australia", city: "Perth", address: "St Georges Terrace 152", lat: -31.9505, lng: 115.8605,
        responsibleName: "Emily Carter", responsibleRole: "Marine Data Scientist", phone: "+61 8 5550 1404", email: "perth@reefdigital.example.com", schedule: "Mon-Fri 9:00-17:00",
      },
      {
        name: "Reef Auckland",
        country: "New Zealand", countryCode: "NZL", state: "Auckland", city: "Auckland", address: "Queen Street 75", lat: -36.8509, lng: 174.7645,
        responsibleName: "Hannah Clarke", responsibleRole: "NZ Country Manager", phone: "+64 9 555 1405", email: "auckland@reefdigital.example.com", schedule: "Mon-Fri 9:00-17:00",
      },
    ],
  },
  {
    name: "Maple Data Systems",
    logo: "🍁",
    description:
      "Proveedor canadiense de infraestructura de datos, ciberseguridad y soluciones de nube soberana.",
    website: "https://mapledata.example.com",
    phone: "+1 416 555 1501",
    email: "sales@mapledata.example.com",
    country: "Canada",
    countryCode: "CAN",
    state: "Ontario",
    city: "Toronto",
    address: "Bay Street 181",
    lat: 43.6532,
    lng: -79.3832,
    employees: 3100,
    foundedAt: new Date("2003-12-09"),
    branches: [
      {
        name: "Maple Vancouver",
        country: "Canada", countryCode: "CAN", state: "British Columbia", city: "Vancouver", address: "Burrard Street 650", lat: 49.2827, lng: -123.1207,
        responsibleName: "Ethan Wong", responsibleRole: "Regional VP", phone: "+1 604 555 1502", email: "vancouver@mapledata.example.com", schedule: "Mon-Fri 9:00-17:00",
      },
      {
        name: "Maple Montreal",
        country: "Canada", countryCode: "CAN", state: "Québec", city: "Montreal", address: "Rue Sainte-Catherine 2020", lat: 45.5017, lng: -73.5673,
        responsibleName: "Émilie Tremblay", responsibleRole: "Directrice Québec", phone: "+1 514 555 1503", email: "montreal@mapledata.example.com", schedule: "Lun-Ven 9:00-17:00",
      },
      {
        name: "Maple Ottawa",
        country: "Canada", countryCode: "CAN", state: "Ontario", city: "Ottawa", address: "Wellington Street 150", lat: 45.4215, lng: -75.6972,
        responsibleName: "Robert Chen", responsibleRole: "Gov Relations Lead", phone: "+1 613 555 1504", email: "ottawa@mapledata.example.com", schedule: "Mon-Fri 9:00-17:00",
      },
    ],
  },
  {
    name: "Gulf Trade Network",
    logo: "🕌",
    description:
      "Plataforma logística y comercial del Golfo que facilita el comercio entre Asia, Europa y Oriente Medio.",
    website: "https://gulftrade.example.com",
    phone: "+971 4 555 1601",
    email: "info@gulftrade.example.com",
    country: "United Arab Emirates",
    countryCode: "ARE",
    state: "Dubai",
    city: "Dubai",
    address: "Sheikh Zayed Road, Emaar Square",
    lat: 25.2048,
    lng: 55.2708,
    employees: 2100,
    foundedAt: new Date("2007-06-06"),
    branches: [
      {
        name: "Gulf Abu Dhabi",
        country: "United Arab Emirates", countryCode: "ARE", state: "Abu Dhabi", city: "Abu Dhabi", address: "Corniche Road 30", lat: 24.4539, lng: 54.3773,
        responsibleName: "Khalid Al Mansouri", responsibleRole: "Director", phone: "+971 2 555 1602", email: "abudhabi@gulftrade.example.com", schedule: "Sun-Thu 8:00-17:00",
      },
      {
        name: "Gulf Riad",
        country: "Saudi Arabia", countryCode: "SAU", state: "Riyadh Province", city: "Riyadh", address: "King Fahd Road 900", lat: 24.7136, lng: 46.6753,
        responsibleName: "Faisal Al Qahtani", responsibleRole: "Country Manager", phone: "+966 11 555 1603", email: "riyadh@gulftrade.example.com", schedule: "Sun-Thu 8:00-17:00",
      },
      {
        name: "Gulf Doha",
        country: "Qatar", countryCode: "QAT", state: "Ad Dawhah", city: "Doha", address: "C-Ring Road 250", lat: 25.2854, lng: 51.531,
        responsibleName: "Abdullah Al Thani", responsibleRole: "Branch Head", phone: "+974 4 555 1604", email: "doha@gulftrade.example.com", schedule: "Sun-Thu 8:00-17:00",
      },
      {
        name: "Gulf Kuwait",
        country: "Kuwait", countryCode: "KWT", state: "Al Asimah", city: "Kuwait City", address: "Arabian Gulf Street 12", lat: 29.3759, lng: 47.9774,
        responsibleName: "Sara Al Sabah", responsibleRole: "Regional Director", phone: "+965 2 555 1605", email: "kuwait@gulftrade.example.com", schedule: "Sun-Thu 8:00-17:00",
      },
    ],
  },
];

async function main() {
  console.log("Seeding database...");

  const admin = await prisma.user.upsert({
    where: { email: "admin@global.org" },
    update: {},
    create: {
      email: "admin@global.org",
      password: PASSWORD,
      name: "Admin Global",
      role: "ADMIN",
    },
  });
  await prisma.user.upsert({
    where: { email: "editor@global.org" },
    update: {},
    create: {
      email: "editor@global.org",
      password: PASSWORD,
      name: "Editor Global",
      role: "EDITOR",
    },
  });
  await prisma.user.upsert({
    where: { email: "viewer@global.org" },
    update: {},
    create: {
      email: "viewer@global.org",
      password: PASSWORD,
      name: "Viewer Global",
      role: "VIEWER",
    },
  });

  const relatedMap = new Map<string, string>();

  for (const org of SEED) {
    const existing = await prisma.organization.findFirst({ where: { name: org.name } });
    if (!existing) {
      const created = await prisma.organization.create({
        data: {
          name: org.name,
          logo: org.logo,
          description: org.description,
          website: org.website,
          phone: org.phone,
          email: org.email,
          status: "ACTIVE",
          employees: org.employees,
          foundedAt: org.foundedAt,
          country: org.country,
          countryCode: org.countryCode,
          state: org.state,
          city: org.city,
          address: org.address,
          latitude: org.lat,
          longitude: org.lng,
          userId: admin.id,
          branches: {
            create: org.branches.map((b) => ({
              name: b.name,
              country: b.country,
              countryCode: b.countryCode,
              state: b.state,
              city: b.city,
              address: b.address,
              latitude: b.lat,
              longitude: b.lng,
              responsibleName: b.responsibleName,
              responsibleRole: b.responsibleRole,
              phone: b.phone,
              email: b.email,
              schedule: b.schedule,
              status: "ACTIVE",
            })),
          },
        },
      });
      relatedMap.set(org.name, created.id);
    } else {
      relatedMap.set(org.name, existing.id);
    }
  }

  for (const org of SEED) {
    for (const relName of org.relatedTo ?? []) {
      const fromId = relatedMap.get(org.name);
      const toId = relatedMap.get(relName);
      if (fromId && toId && fromId !== toId) {
        await prisma.organizationRelation.upsert({
          where: { fromId_toId: { fromId, toId } },
          update: {},
          create: { fromId, toId },
        });
      }
    }
  }

  const hasWelcome = await prisma.notification.findFirst({
    where: { userId: admin.id, type: { in: ["WELCOME", "SYSTEM"] } },
  });
  if (!hasWelcome) {
    await prisma.notification.createMany({
      data: [
        {
          userId: admin.id,
          type: "WELCOME",
          message: "Bienvenido a Global Org Map. Tu centro de monitoreo geográfico está listo.",
          organizationId: relatedMap.get("NovaTech Solutions"),
        },
        {
          userId: admin.id,
          type: "SYSTEM",
          message: "Se importaron 16 organizaciones y 50+ sucursales de demostración.",
        },
      ],
    });
  }

  const orgCount = await prisma.organization.count();
  const branchCount = await prisma.branch.count();
  console.log(`Done. ${orgCount} organizations, ${branchCount} branches.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
