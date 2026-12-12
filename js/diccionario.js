/* =========================================================
   diccionario.js · Traducciones español ↔ inglés
   TheMealDB solo está en inglés: el usuario busca en español y
   la app consulta la API con los nombres en inglés.
   Cada ingrediente tiene varias variantes porque la API distingue
   nombres como "Onion", "Onions" o "Red Onions".
   ========================================================= */
import { normalizar } from "./utils.js";

export const INGREDIENTES = [
  { es: "Aceite de oliva", en: ["Olive Oil", "Extra Virgin Olive Oil"] },
  { es: "Aguacate", en: ["Avocado"] },
  { es: "Ajo", en: ["Garlic", "Garlic Clove"] },
  { es: "Alubias", en: ["Kidney Beans", "Cannellini Beans", "Borlotti Beans"] },
  { es: "Apio", en: ["Celery"] },
  { es: "Arroz", en: ["Rice", "Basmati Rice", "Jasmine Rice"] },
  { es: "Atún", en: ["Tuna"] },
  { es: "Azúcar", en: ["Sugar", "Caster Sugar", "Brown Sugar"] },
  { es: "Bacon", en: ["Bacon"] },
  { es: "Berenjena", en: ["Aubergine", "Egg Plants"] },
  { es: "Brócoli", en: ["Broccoli"] },
  { es: "Calabacín", en: ["Courgettes", "Zucchini"] },
  { es: "Calabaza", en: ["Squash", "Pumpkin"] },
  { es: "Carne picada", en: ["Minced Beef", "Lean Minced Beef"] },
  { es: "Cebolla", en: ["Onion", "Onions", "Red Onions"] },
  { es: "Cerdo", en: ["Pork"] },
  { es: "Champiñones", en: ["Mushrooms", "Chestnut Mushroom"] },
  {
    es: "Chocolate",
    en: ["Dark Chocolate", "Plain Chocolate", "Milk Chocolate"],
  },
  { es: "Chorizo", en: ["Chorizo"] },
  { es: "Col rizada", en: ["Kale"] },
  { es: "Cordero", en: ["Lamb", "Lamb Leg", "Lamb Shoulder"] },
  { es: "Cuscús", en: ["Couscous"] },
  { es: "Espaguetis", en: ["Spaghetti"] },
  { es: "Espinacas", en: ["Spinach"] },
  { es: "Fideos de arroz", en: ["Rice Noodles", "Rice Vermicelli"] },
  { es: "Fresas", en: ["Strawberries"] },
  { es: "Gambas", en: ["Prawns", "King Prawns", "Raw King Prawns"] },
  { es: "Garbanzos", en: ["Chickpeas"] },
  { es: "Guisantes", en: ["Peas"] },
  { es: "Harina", en: ["Plain Flour", "Flour"] },
  { es: "Huevos", en: ["Eggs", "Egg"] },
  { es: "Jamón", en: ["Ham", "Parma Ham"] },
  { es: "Jengibre", en: ["Ginger"] },
  { es: "Judías verdes", en: ["Green Beans"] },
  { es: "Leche", en: ["Milk", "Whole Milk"] },
  { es: "Leche de coco", en: ["Coconut Milk"] },
  { es: "Lechuga", en: ["Lettuce"] },
  { es: "Lentejas", en: ["Lentils", "Red Lentils"] },
  { es: "Lima", en: ["Lime"] },
  { es: "Limón", en: ["Lemon", "Lemons", "Lemon Juice"] },
  { es: "Maíz", en: ["Sweetcorn", "Corn"] },
  { es: "Mantequilla", en: ["Butter", "Unsalted Butter", "Salted Butter"] },
  { es: "Manzana", en: ["Apples", "Bramley Apples"] },
  { es: "Mozzarella", en: ["Mozzarella", "Mozzarella Balls"] },
  { es: "Nata", en: ["Double Cream", "Heavy Cream", "Cream"] },
  { es: "Pan", en: ["Bread"] },
  { es: "Parmesano", en: ["Parmesan", "Parmesan Cheese"] },
  { es: "Pasta", en: ["Penne Rigate", "Rigatoni", "Farfalle"] },
  { es: "Patatas", en: ["Potatoes", "Small Potatoes", "Floury Potatoes"] },
  { es: "Pechuga de pollo", en: ["Chicken Breast", "Chicken Breasts"] },
  { es: "Pepino", en: ["Cucumber"] },
  { es: "Perejil", en: ["Parsley", "Chopped Parsley"] },
  { es: "Pescado blanco", en: ["White Fish", "White Fish Fillets", "Cod"] },
  { es: "Pimiento rojo", en: ["Red Pepper"] },
  { es: "Pimiento verde", en: ["Green Pepper"] },
  { es: "Plátano", en: ["Bananas", "Banana"] },
  { es: "Pollo", en: ["Chicken", "Chicken Thighs", "Chicken Legs"] },
  { es: "Puerro", en: ["Leek"] },
  { es: "Queso", en: ["Cheese", "Cheddar Cheese"] },
  { es: "Queso feta", en: ["Feta", "Cubed Feta Cheese"] },
  { es: "Salchichas", en: ["Sausages"] },
  { es: "Salmón", en: ["Salmon"] },
  { es: "Ternera", en: ["Beef", "Beef Fillet", "Beef Brisket"] },
  { es: "Tofu", en: ["Tofu"] },
  { es: "Tomate", en: ["Tomatoes", "Tomato", "Cherry Tomatoes"] },
  { es: "Tomate triturado", en: ["Chopped Tomatoes", "Canned Tomatoes"] },
  { es: "Yogur", en: ["Yogurt", "Greek Yogurt"] },
  { es: "Zanahoria", en: ["Carrots"] },
];

/* Ingredientes frecuentes en las recetas que no están en el buscador */
const OTROS_INGREDIENTES = {
  salt: "Sal",
  "sea salt": "Sal marina",
  pepper: "Pimienta",
  "black pepper": "Pimienta negra",
  water: "Agua",
  oil: "Aceite",
  "vegetable oil": "Aceite vegetal",
  "sunflower oil": "Aceite de girasol",
  cumin: "Comino",
  "ground cumin": "Comino molido",
  paprika: "Pimentón",
  "smoked paprika": "Pimentón ahumado",
  oregano: "Orégano",
  thyme: "Tomillo",
  basil: "Albahaca",
  coriander: "Cilantro",
  cinnamon: "Canela",
  turmeric: "Cúrcuma",
  nutmeg: "Nuez moscada",
  "bay leaf": "Laurel",
  "bay leaves": "Laurel",
  rosemary: "Romero",
  mint: "Hierbabuena",
  "soy sauce": "Salsa de soja",
  "chicken stock": "Caldo de pollo",
  "vegetable stock": "Caldo de verduras",
  "beef stock": "Caldo de carne",
  honey: "Miel",
  vinegar: "Vinagre",
  "white wine": "Vino blanco",
  "red wine": "Vino tinto",
  "chilli powder": "Chile en polvo",
  "red chilli": "Guindilla roja",
  "spring onions": "Cebolleta",
  shallots: "Chalotas",
  "egg yolks": "Yemas de huevo",
  "egg white": "Claras de huevo",
};

/* Mapa inglés (en minúsculas) → español, para traducir los ingredientes del detalle */
const TRADUCCION_INGREDIENTES = new Map(Object.entries(OTROS_INGREDIENTES));
INGREDIENTES.forEach(({ es, en }) => {
  en.forEach((nombre) => {
    if (!TRADUCCION_INGREDIENTES.has(nombre.toLowerCase())) {
      TRADUCCION_INGREDIENTES.set(nombre.toLowerCase(), es);
    }
  });
});

const PAISES = {
  American: "Estados Unidos",
  British: "Reino Unido",
  Canadian: "Canadá",
  Chinese: "China",
  Croatian: "Croacia",
  Dutch: "Países Bajos",
  Egyptian: "Egipto",
  Filipino: "Filipinas",
  French: "Francia",
  Greek: "Grecia",
  Indian: "India",
  Irish: "Irlanda",
  Italian: "Italia",
  Jamaican: "Jamaica",
  Japanese: "Japón",
  Kenyan: "Kenia",
  Malaysian: "Malasia",
  Mexican: "México",
  Moroccan: "Marruecos",
  Polish: "Polonia",
  Portuguese: "Portugal",
  Russian: "Rusia",
  Spanish: "España",
  Thai: "Tailandia",
  Tunisian: "Túnez",
  Turkish: "Turquía",
  Ukrainian: "Ucrania",
  Vietnamese: "Vietnam",
};

const CATEGORIAS = {
  Beef: "Ternera",
  Breakfast: "Desayuno",
  Chicken: "Pollo",
  Dessert: "Postre",
  Goat: "Cabra",
  Lamb: "Cordero",
  Miscellaneous: "Varios",
  Pasta: "Pasta",
  Pork: "Cerdo",
  Seafood: "Pescado y marisco",
  Side: "Guarnición",
  Starter: "Entrante",
  Vegan: "Vegano",
  Vegetarian: "Vegetariano",
};

export const traducirIngrediente = (nombre) =>
  TRADUCCION_INGREDIENTES.get(nombre.toLowerCase()) ?? nombre;

export const traducirPais = (area) => PAISES[area] ?? area;

export const traducirCategoria = (categoria) =>
  CATEGORIAS[categoria] ?? categoria;

/** Ingredientes cuyo nombre en español contiene el texto buscado (sin tener en cuenta tildes). */
export function buscarIngredientes(texto, excluir = [], limite = 6) {
  const consulta = normalizar(texto.trim());
  if (!consulta) return [];

  return INGREDIENTES.filter(
    (item) => !excluir.includes(item) && normalizar(item.es).includes(consulta),
  )
    .sort(
      (a, b) =>
        normalizar(a.es).indexOf(consulta) -
          normalizar(b.es).indexOf(consulta) || a.es.localeCompare(b.es, "es"),
    )
    .slice(0, limite);
}
