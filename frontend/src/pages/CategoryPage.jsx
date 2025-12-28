import { useState } from "react";
import { useInventory } from "../context/InventoryContext";
import { Trash2 } from "lucide-react";

const CategoryPage = () => {
  const { categories, addCategory, deleteCategory } = useInventory();
  const [category, setCategory] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    addCategory(category);
    setCategory("");
  };

  return (
    <div className="p-6">
      <h2 className="text-xl font-semibold mb-4">Manage Categories</h2>

      {/* ADD CATEGORY */}
      <form onSubmit={handleSubmit} className="flex gap-3 mb-6">
        <input
          type="text"
          placeholder="Category name"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="border px-3 py-2 rounded w-64"
          required
        />
        <button className="bg-black text-white px-4 rounded">
          Add
        </button>
      </form>

      {/* CATEGORY LIST */}
      <div className="space-y-2">
        {categories.map((cat) => (
          <div
            key={cat._id}
            className="flex justify-between items-center border p-3 rounded"
          >
            <span>{cat.name}</span>
            <Trash2
              className="cursor-pointer text-red-500"
              onClick={() => deleteCategory(cat._id)}
            />
          </div>
        ))}
      </div>
    </div>
  );
};

export default CategoryPage;
