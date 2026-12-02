import { useState } from "react";

const categories = ["Food", "Water", "Medical Supplies", "Shelter", "Other"];

const emptyResource = {
  resourceName: "",
  quantity: "",
  location: "",
  category: "Water",
};

function ResourceForm({ onCreate }) {
  const [form, setForm] = useState(emptyResource);

  async function submit(event) {
    event.preventDefault();
    const success = await onCreate({ ...form, quantity: Number(form.quantity) });
    if (success) setForm(emptyResource);
  }

  return (
    <form className="form-card" onSubmit={submit}>
      <div className="form-card-heading">
        <span className="form-icon form-icon--blue" aria-hidden="true">▦</span>
        <div><h2>Add supply record</h2><p>Track a quantity and where the supplies are stored.</p></div>
      </div>
      <div className="form-grid form-grid--three">
        <label className="field">
          <span>Supply name <b aria-hidden="true">*</b></span>
          <input value={form.resourceName} onChange={(event) => setForm({ ...form, resourceName: event.target.value })} required maxLength={80} placeholder="e.g. Bottled water cases" />
        </label>
        <label className="field">
          <span>Category <b aria-hidden="true">*</b></span>
          <select value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })}>
            {categories.map((category) => <option key={category}>{category}</option>)}
          </select>
        </label>
        <label className="field">
          <span>Quantity <b aria-hidden="true">*</b></span>
          <input type="number" value={form.quantity} onChange={(event) => setForm({ ...form, quantity: event.target.value })} required min="0" max="1000000" step="1" placeholder="0" />
        </label>
        <label className="field field--wide">
          <span>Storage location <b aria-hidden="true">*</b></span>
          <input value={form.location} onChange={(event) => setForm({ ...form, location: event.target.value })} required maxLength={120} placeholder="Community center, room, or area" />
        </label>
      </div>
      <div className="form-actions"><button className="button">Add to inventory</button></div>
    </form>
  );
}

export default function Resources({ resources, user, onCreateResource, onUpdateResource, onDeleteResource }) {
  const isManager = user.role === "Manager";
  const totalUnits = resources.reduce((sum, item) => sum + item.quantity, 0);

  async function adjustQuantity(resource, change) {
    const quantity = Math.max(0, resource.quantity + change);
    await onUpdateResource(resource._id, {
      quantity,
      status: quantity === 0 ? "Unavailable" : "Available",
    });
  }

  return (
    <section>
      <div className="page-intro">
        <div>
          <p className="eyebrow">Community inventory</p>
          <h1>Supply tracking</h1>
          <p className="intro-copy">Keep a shared count of supplies and their listed locations.</p>
        </div>
        <div className="inventory-total"><strong>{totalUnits.toLocaleString()}</strong><span>units tracked</span></div>
      </div>

      {isManager && <ResourceForm onCreate={onCreateResource} />}

      <section className="panel records-panel">
        <div className="records-heading">
          <div><h2>Inventory</h2><p>{resources.length} tracked supply {resources.length === 1 ? "item" : "items"}</p></div>
          <div className="task-legend"><span><i className="legend-dot legend-dot--available" />Available</span><span><i className="legend-dot legend-dot--empty" />Out of stock</span></div>
        </div>
        {resources.length === 0 ? (
          <div className="empty-state empty-state--inline">
            <span className="empty-symbol" aria-hidden="true">▦</span>
            <strong>No supplies have been recorded</strong>
            <span>{isManager ? "Add an inventory item above to get started." : "A manager can add items to the shared inventory."}</span>
          </div>
        ) : (
          <div className="inventory-list">
            {resources.map((resource) => (
              <article className="inventory-row" key={resource._id}>
                <span className={`inventory-icon inventory-icon--${resource.category.toLowerCase().replaceAll(" ", "-")}`} aria-hidden="true">
                  {resource.category === "Water" ? "◌" : resource.category === "Food" ? "◒" : resource.category === "Shelter" ? "⌂" : resource.category === "Medical Supplies" ? "+" : "▦"}
                </span>
                <div className="inventory-name"><strong>{resource.resourceName}</strong><span>{resource.category} · {resource.location}</span></div>
                <div className="inventory-quantity"><strong>{resource.quantity.toLocaleString()}</strong><span>{resource.status}</span></div>
                {isManager && (
                  <div className="quantity-controls" aria-label={`Adjust ${resource.resourceName} count`}>
                    <button className="quantity-button" onClick={() => adjustQuantity(resource, -1)} disabled={resource.quantity <= 0} aria-label={`Remove one ${resource.resourceName}`}>−</button>
                    <button className="quantity-button" onClick={() => adjustQuantity(resource, 1)} aria-label={`Add one ${resource.resourceName}`}>+</button>
                    <button className="text-button text-button--danger" onClick={() => onDeleteResource(resource._id)}>Remove</button>
                  </div>
                )}
              </article>
            ))}
          </div>
        )}
      </section>
    </section>
  );
}
