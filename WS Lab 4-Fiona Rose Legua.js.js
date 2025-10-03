// Sample dataset
let inventory = [
  { name: "Laptop", category: "Electronics", price: 1000, stock: 8 },
  { name: "Headphones", category: "Electronics", price: 150, stock: 3 },
  { name: "Chair", category: "Furniture", price: 200, stock: 10 },
  { name: "Table", category: "Furniture", price: 350, stock: 2 },
  { name: "Shoes", category: "Clothing", price: 80, stock: 15 }
];

// 1. Calculate the total value of all stock
function getTotalInventoryValue(products) {
  return products.reduce((total, product) => total + (product.price * product.stock), 0);
}

// 2. Find the product with the highest price
function getMostExpensiveProduct(products) {
  return products.reduce((max, product) => (product.price > max.price ? product : max), products[0]);
}

// 3. Filter products that are low in stock (less than 5 items)
function getLowStockProducts(products, threshold = 5) {
  return products.filter(product => product.stock < threshold);
}

// 4. Group products by category
function groupByCategory(products) {
  return products.reduce((grouped, product) => {
    if (!grouped[product.category]) {
      grouped[product.category] = [];
    }
    grouped[product.category].push(product);
    return grouped;
  }, {});
}

// 5. Simulate fetching new batch of products asynchronously and update inventory
function fetchNewProducts() {
  return new Promise(resolve => {
    setTimeout(() => {
      resolve([
        { name: "Smartphone", category: "Electronics", price: 700, stock: 12 },
        { name: "Jacket", category: "Clothing", price: 120, stock: 6 }
      ]);
    }, 2000); // simulate 2-second API delay
  });
}

// Example usage
console.log("Total Inventory Value:", getTotalInventoryValue(inventory));
console.log("Most Expensive Product:", getMostExpensiveProduct(inventory));
console.log("Low Stock Products:", getLowStockProducts(inventory));
console.log("Grouped by Category:", groupByCategory(inventory));

// Update inventory with new products
fetchNewProducts().then(newProducts => {
  inventory = [...inventory, ...newProducts];
  console.log("Updated Inventory:", inventory);
});