let totalBill = 0;

// ---------------- Observer ----------------
class Eatery {
  constructor(name) {
    this.name = name;
    this.subscribers = [];
  }
  addSubscriber(agent) {
    this.subscribers.push(agent);
    logObserverMsg(`Agent ${agent.agentName} subscribed`);
  }
  broadcast(order) {
    this.subscribers.forEach(s => s.update(order));
  }
  newOrder(order) {
    logObserverMsg(`🍴 ${this.name} received order: ${order.details}`);
    this.broadcast(order);
  }
}

class Rider {
  constructor(agentName) { this.agentName = agentName; }
  update(order) {
    logObserverMsg(`📢 ${this.agentName} got order: ${order.details}`);
  }
}

const eatery = new Eatery("QuickBite");

function addAgent() {
  const name = document.getElementById("agentSelect").value;
  if (!name) return;

  if (eatery.subscribers.find(a => a.agentName === name)) {
    logObserverMsg(`⚠️ ${name} already subscribed`);
    return;
  }

  const rider = new Rider(name);
  eatery.addSubscriber(rider);

  const li = document.createElement("li");
  li.textContent = name;
  document.getElementById("agentList").appendChild(li);

  logObserverMsg(`✅ Rider ${name} added`);
}

function restaurantReceiveOrder() {
  const desc = document.getElementById("orderDesc").value.trim();
  if (!desc) return;
  const order = { details: desc };
  eatery.newOrder(order);
  document.getElementById("orderDesc").value = "";
}

function logObserverMsg(msg) {
  document.getElementById("observerLog").textContent += msg + "\n";
  document.getElementById("notificationLog").textContent += msg + "\n";
}

// ---------------- Strategy ----------------
class DeliveryPlan { calculateCost(distance) { return 0; } }
class NormalPlan extends DeliveryPlan {
  calculateCost(distance) { return 25 + distance * 7; }
}
class FastPlan extends DeliveryPlan {
  calculateCost(distance) { return 50 + distance * 10; }
}
class FreePlan extends DeliveryPlan {
  calculateCost(distance) { return 0; }
}

function calculateDelivery() {
  const distance = Number(document.getElementById("distance").value);
  const type = document.getElementById("deliveryType").value;

  let plan;
  switch (type) {
    case "standard": plan = new NormalPlan(); break;
    case "express": plan = new FastPlan(); break;
    default: plan = new FreePlan();
  }

  const cost = plan.calculateCost(distance);
  document.getElementById("strategyResult").textContent = `₹${cost}`;
  document.getElementById("strategyLog").textContent +=
    `Mode: ${type}, Distance: ${distance}km → Fee: ₹${cost}\n`;
}

// ---------------- Command ----------------
class KitchenService {
  constructor() { this.orderList = []; }
  place(order) {
    this.orderList.push(order);
    return `✅ Placed order: ${order.item}`;
  }
  cancel() {
    return this.orderList.pop() ? "❌ Last order removed" : "No orders to cancel";
  }
  track() {
    return this.orderList.length ?
      `📍 Tracking: ${this.orderList[this.orderList.length - 1].item}` :
      "No orders available";
  }
}

class Command { run(){} }
class PlaceCmd extends Command {
  constructor(service, order) { super(); this.service = service; this.order = order; }
  run() { return this.service.place(this.order); }
}
class CancelCmd extends Command {
  constructor(service) { super(); this.service = service; }
  run() { return this.service.cancel(); }
}
class TrackCmd extends Command {
  constructor(service) { super(); this.service = service; }
  run() { return this.service.track(); }
}

const kitchen = new KitchenService();

function addMenuItem() {
  const name = document.getElementById("menuItem").value.trim();
  const price = Number(document.getElementById("menuPrice").value);
  if (!name || !price) return;

  addToCart(name, price);
  document.getElementById("menuItem").value = "";
  document.getElementById("menuPrice").value = "";
}

function addToCartFromMenu(el) {
  const name = el.getAttribute("data-name");
  const price = Number(el.getAttribute("data-price"));
  addToCart(name, price);
}

function addToCart(name, price) {
  const li = document.createElement("li");
  li.textContent = `${name} - ₹${price}`;
  document.getElementById("cartList").appendChild(li);

  totalBill += price;
  updateBill();

  logCommandMsg(`🛒 Added ${name} (₹${price})`);
}

function placeOrder() {
  const items = [...document.querySelectorAll("#cartList li")];
  if (!items.length) {
    logCommandMsg("⚠️ Cart empty!");
    return;
  }
  items.forEach(li => {
    const cmd = new PlaceCmd(kitchen, { item: li.textContent });
    logCommandMsg(cmd.run());
  });
  document.getElementById("cartList").innerHTML = "";
  totalBill = 0;
  updateBill();
}

function cancelLastOrder() {
  const cmd = new CancelCmd(kitchen);
  logCommandMsg(cmd.run());
}

function trackOrderPopup() {
  const cmd = new TrackCmd(kitchen);
  logCommandMsg(cmd.run());
}

function clearAllOrders() {
  kitchen.orderList = [];
  document.getElementById("cartList").innerHTML = "";
  document.getElementById("commandLog").textContent = "";
  totalBill = 0;
  updateBill();
}

function updateBill() {
  document.getElementById("cartTotal").textContent = totalBill;
}

function logCommandMsg(msg) {
  document.getElementById("commandLog").textContent += msg + "\n";
}
