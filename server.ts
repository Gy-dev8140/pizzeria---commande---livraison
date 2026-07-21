import express from 'express';
import path from 'path';
import { promises as fs } from 'fs';
import { createServer as createViteServer } from 'vite';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

const PIZZAS_FILE_PATH = path.join(process.cwd(), 'pizzas.json');
const ORDERS_FILE_PATH = path.join(process.cwd(), 'orders.json');

const DEFAULT_PIZZAS = [
  {
    id: "margherita",
    name: "Margherita",
    description: "Sauce tomate, mozzarella fior di latte, basilic frais, filet d'huile d'olive extra-vierge.",
    price: 3000,
    image: "https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: "royale",
    name: "Royale",
    description: "Sauce tomate, jambon supérieur, champignons de Paris frais, mozzarella fior di latte, origan.",
    price: 4000,
    image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: "pizzy",
    name: "Pizzy",
    description: "Sauce tomate, pepperoni de boeuf, mozzarella fior di latte, origan, piments doux séchés.",
    price: 4500,
    image: "https://images.unsplash.com/photo-1628840042765-356cda07504e?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: "four_cheese",
    name: "Pizza 4 Fromages",
    description: "Mélange onctueux de mozzarella fior di latte, fromage de chèvre, gorgonzola AOP et emmental.",
    price: 5000,
    image: "https://images.unsplash.com/photo-1593560708920-61dd98c46a4e?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: "special_house",
    name: "Pizza Spéciale Maison",
    description: "Sauce tomate maison, viande hachée assaisonnée, poivrons marinés, oignons confits, œuf, crème d'ail.",
    price: 6000,
    image: "https://images.unsplash.com/photo-1534308983496-4fabb1a015ee?auto=format&fit=crop&w=600&q=80"
  }
];

// Helper to get pizzas
async function getPizzas() {
  try {
    const data = await fs.readFile(PIZZAS_FILE_PATH, 'utf-8');
    return JSON.parse(data);
  } catch (error) {
    // If doesn't exist, save defaults
    await fs.writeFile(PIZZAS_FILE_PATH, JSON.stringify(DEFAULT_PIZZAS, null, 2));
    return DEFAULT_PIZZAS;
  }
}

// Helper to get orders
async function getOrders() {
  try {
    const data = await fs.readFile(ORDERS_FILE_PATH, 'utf-8');
    return JSON.parse(data);
  } catch (error) {
    await fs.writeFile(ORDERS_FILE_PATH, JSON.stringify([], null, 2));
    return [];
  }
}

// Helper to save orders
async function saveOrders(orders: any[]) {
  await fs.writeFile(ORDERS_FILE_PATH, JSON.stringify(orders, null, 2));
}

// Check admin credentials
function getAdminPassword(): string {
  return process.env.ADMIN_PASSWORD || "admin";
}

// API Routes
app.get('/api/pizzas', async (req, res) => {
  try {
    const pizzas = await getPizzas();
    res.json(pizzas);
  } catch (error) {
    res.status(500).json({ error: 'Impossible de récupérer le catalogue' });
  }
});

// Admin Authentication Route
app.post('/api/admin/login', (req, res) => {
  const { password } = req.body;
  if (password === getAdminPassword()) {
    res.json({ success: true });
  } else {
    res.status(401).json({ success: false, error: 'Mot de passe incorrect' });
  }
});

// Create Order Route
app.post('/api/orders', async (req, res) => {
  try {
    const {
      type,
      customerName,
      phone,
      urgency,
      neighborhood,
      gpsCoordinates,
      gpsLink,
      items,
      total
    } = req.body;

    if (!customerName || !phone || !urgency || !items || items.length === 0) {
      return res.status(400).json({ error: 'Informations de commande incomplètes' });
    }

    const orders = await getOrders();
    
    // Generate unique short id (e.g., PIZ-82931)
    const randomNum = Math.floor(100000 + Math.random() * 900000);
    const orderNumber = `PIZ-${randomNum}`;

    const newOrder = {
      id: orderNumber,
      orderNumber,
      date: new Date().toISOString(),
      type,
      status: 'pending',
      customerName,
      phone,
      urgency,
      neighborhood: type === 'delivery' ? neighborhood : undefined,
      gpsCoordinates: type === 'delivery' ? gpsCoordinates : undefined,
      gpsLink: type === 'delivery' ? gpsLink : undefined,
      items,
      total
    };

    orders.unshift(newOrder); // Add to the top
    await saveOrders(orders);

    res.status(201).json(newOrder);
  } catch (error) {
    res.status(500).json({ error: 'Erreur lors de la création de la commande' });
  }
});

// Middleware to protect admin routes
async function checkAdminMiddleware(req: express.Request, res: express.Response, next: express.NextFunction) {
  const authHeader = req.headers.authorization;
  if (!authHeader) {
    return res.status(401).json({ error: 'Non autorisé' });
  }
  const password = authHeader.replace('Bearer ', '');
  if (password === getAdminPassword()) {
    next();
  } else {
    res.status(401).json({ error: 'Non autorisé' });
  }
}

// Get Orders (Admin Only)
app.get('/api/orders', checkAdminMiddleware, async (req, res) => {
  try {
    const orders = await getOrders();
    res.json(orders);
  } catch (error) {
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// Update Order Status (Admin Only)
app.put('/api/orders/:id/status', checkAdminMiddleware, async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const allowedStatuses = ['pending', 'preparing', 'delivered', 'picked_up'];
    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({ error: 'Statut invalide' });
    }

    const orders = await getOrders();
    const orderIndex = orders.findIndex((o: any) => o.id === id);

    if (orderIndex === -1) {
      return res.status(404).json({ error: 'Commande non trouvée' });
    }

    orders[orderIndex].status = status;
    await saveOrders(orders);

    res.json(orders[orderIndex]);
  } catch (error) {
    res.status(500).json({ error: 'Erreur lors de la mise à jour' });
  }
});

// Delete Order (Admin Only)
app.delete('/api/orders/:id', checkAdminMiddleware, async (req, res) => {
  try {
    const { id } = req.params;
    const orders = await getOrders();
    const filteredOrders = orders.filter((o: any) => o.id !== id);

    if (orders.length === filteredOrders.length) {
      return res.status(404).json({ error: 'Commande non trouvée' });
    }

    await saveOrders(filteredOrders);
    res.json({ success: true, message: 'Commande supprimée avec succès' });
  } catch (error) {
    res.status(500).json({ error: 'Erreur lors de la suppression' });
  }
});

// Server boot with Vite support
async function start() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

start();
