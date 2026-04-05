import Input from "../ui/Input.jsx";
import Select from "../ui/Select.jsx";
import Button from "../ui/Button.jsx";
import { CATEGORIES } from "../../utils/format.js";

export default function ExpenseFilters({ filters, onChange }) {
  const handleChange = (key, value) => {
    onChange({ ...filters, [key]: value });
  };

  const handleReset = () => {
    onChange({ keyword: "", from: "", to: "", category: "" });
  };

  return (
    <div className="flex flex-wrap gap-3 items-end">
      <div className="w-48">
        <Input
          label="Search"
          placeholder="Search description..."
          value={filters.keyword || ""}
          onChange={(e) => handleChange("keyword", e.target.value)}
        />
      </div>
      <div className="w-36">
        <Input
          label="From"
          type="date"
          value={filters.from || ""}
          onChange={(e) => handleChange("from", e.target.value)}
        />
      </div>
      <div className="w-36">
        <Input
          label="To"
          type="date"
          value={filters.to || ""}
          onChange={(e) => handleChange("to", e.target.value)}
        />
      </div>
      <div className="w-36">
        <Select
          label="Category"
          value={filters.category || ""}
          onChange={(e) => handleChange("category", e.target.value)}
        >
          <option value="">All categories</option>
          {CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>{cat}</option>
          ))}
        </Select>
      </div>
      <Button variant="secondary" size="sm" onClick={handleReset} className="mb-0.5">
        Reset
      </Button>
    </div>
  );
}
