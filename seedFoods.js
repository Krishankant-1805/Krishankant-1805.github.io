const mongoose = require('mongoose');
const { FoodDatabase } = require('./models/Meal');
require('dotenv').config();

const foodData = [
  { name: 'Chicken Breast', category: 'Protein', calories: 165, protein: 31, carbs: 0, fat: 3.6 },
  { name: 'Chicken Thigh', category: 'Protein', calories: 209, protein: 26, carbs: 0, fat: 11 },
  { name: 'Egg (Whole)', category: 'Protein', calories: 155, protein: 13, carbs: 1, fat: 11, unit: 'per 2 eggs' },
  { name: 'Egg White', category: 'Protein', calories: 52, protein: 11, carbs: 0.7, fat: 0.2 },
  { name: 'Paneer', category: 'Protein', calories: 265, protein: 18, carbs: 3, fat: 20 },
  { name: 'Whey Protein', category: 'Protein', calories: 400, protein: 80, carbs: 6, fat: 5, unit: 'per 100g powder' },
  { name: 'Tuna (Canned)', category: 'Protein', calories: 116, protein: 26, carbs: 0, fat: 1 },
  { name: 'Salmon', category: 'Protein', calories: 208, protein: 20, carbs: 0, fat: 13 },
  { name: 'Greek Yogurt', category: 'Protein', calories: 59, protein: 10, carbs: 3.6, fat: 0.4 },
  { name: 'Soya Chunks (Dry)', category: 'Protein', calories: 345, protein: 52, carbs: 33, fat: 0.5 },
  { name: 'Tofu (Firm)', category: 'Protein', calories: 76, protein: 8, carbs: 2, fat: 4.2 },
  { name: 'Moong Dal (Dry)', category: 'Protein', calories: 347, protein: 24, carbs: 63, fat: 1.2 },
  { name: 'Chana Dal', category: 'Protein', calories: 364, protein: 22, carbs: 61, fat: 5 },
  { name: 'Lentils (Masoor)', category: 'Protein', calories: 352, protein: 26, carbs: 60, fat: 1 },
  { name: 'Cottage Cheese', category: 'Protein', calories: 98, protein: 11, carbs: 3.4, fat: 4.3 },
  { name: 'White Rice (Cooked)', category: 'Carbs', calories: 130, protein: 2.7, carbs: 28, fat: 0.3 },
  { name: 'Brown Rice (Cooked)', category: 'Carbs', calories: 123, protein: 2.7, carbs: 26, fat: 1 },
  { name: 'Oats (Rolled)', category: 'Carbs', calories: 389, protein: 17, carbs: 66, fat: 7 },
  { name: 'Whole Wheat Roti', category: 'Carbs', calories: 297, protein: 9, carbs: 57, fat: 3, unit: 'per 100g atta' },
  { name: 'Sweet Potato', category: 'Carbs', calories: 86, protein: 1.6, carbs: 20, fat: 0.1 },
  { name: 'Banana', category: 'Carbs', calories: 89, protein: 1.1, carbs: 23, fat: 0.3 },
  { name: 'Apple', category: 'Carbs', calories: 52, protein: 0.3, carbs: 14, fat: 0.2 },
  { name: 'Quinoa (Cooked)', category: 'Carbs', calories: 120, protein: 4.4, carbs: 21, fat: 1.9 },
  { name: 'Poha', category: 'Carbs', calories: 346, protein: 7, carbs: 77, fat: 1 },
  { name: 'Potato', category: 'Carbs', calories: 77, protein: 2, carbs: 17, fat: 0.1 },
  { name: 'Mango', category: 'Carbs', calories: 60, protein: 0.8, carbs: 15, fat: 0.4 },
  { name: 'Bread (Brown)', category: 'Carbs', calories: 247, protein: 13, carbs: 41, fat: 3.5 },
  { name: 'Almonds', category: 'Fats', calories: 579, protein: 21, carbs: 22, fat: 50 },
  { name: 'Peanuts', category: 'Fats', calories: 567, protein: 26, carbs: 16, fat: 49 },
  { name: 'Peanut Butter', category: 'Fats', calories: 588, protein: 25, carbs: 20, fat: 50 },
  { name: 'Avocado', category: 'Fats', calories: 160, protein: 2, carbs: 9, fat: 15 },
  { name: 'Ghee', category: 'Fats', calories: 900, protein: 0, carbs: 0, fat: 100 },
  { name: 'Cashews', category: 'Fats', calories: 553, protein: 18, carbs: 30, fat: 44 },
  { name: 'Walnuts', category: 'Fats', calories: 654, protein: 15, carbs: 14, fat: 65 },
  { name: 'Chia Seeds', category: 'Fats', calories: 486, protein: 17, carbs: 42, fat: 31 },
  { name: 'Whole Milk', category: 'Dairy', calories: 61, protein: 3.2, carbs: 4.8, fat: 3.3 },
  { name: 'Skim Milk', category: 'Dairy', calories: 34, protein: 3.4, carbs: 5, fat: 0.1 },
  { name: 'Curd (Dahi)', category: 'Dairy', calories: 61, protein: 3.5, carbs: 4.7, fat: 3.3 },
  { name: 'Cheese (Cheddar)', category: 'Dairy', calories: 402, protein: 25, carbs: 1.3, fat: 33 },
  { name: 'Spinach', category: 'Veggies', calories: 23, protein: 2.9, carbs: 3.6, fat: 0.4 },
  { name: 'Broccoli', category: 'Veggies', calories: 34, protein: 2.8, carbs: 7, fat: 0.4 },
  { name: 'Mushrooms', category: 'Veggies', calories: 22, protein: 3.1, carbs: 3.3, fat: 0.3 },
  { name: 'Bell Pepper', category: 'Veggies', calories: 31, protein: 1, carbs: 6, fat: 0.3 },
  { name: 'Cucumber', category: 'Veggies', calories: 15, protein: 0.7, carbs: 3.6, fat: 0.1 },
  { name: 'Tomato', category: 'Veggies', calories: 18, protein: 0.9, carbs: 3.9, fat: 0.2 }
];

async function seedFoodDatabase() {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/grindset');
    console.log('Connected to MongoDB');

    // Clear existing data
    await FoodDatabase.deleteMany({});
    console.log('Cleared existing food database');

    // Insert new data
    await FoodDatabase.insertMany(foodData);
    console.log(`Seeded ${foodData.length} food items`);

    console.log('Food database seeded successfully!');
  } catch (error) {
    console.error('Error seeding food database:', error);
  } finally {
    await mongoose.connection.close();
    console.log('Database connection closed');
  }
}

// Run if called directly
if (require.main === module) {
  seedFoodDatabase();
}

module.exports = seedFoodDatabase;