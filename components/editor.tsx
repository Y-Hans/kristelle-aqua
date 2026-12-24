"use client";
import { useState } from "react";
import { Product, Category } from "@prisma/client";
import { Spec, Field, Mode, label } from "@/lib/common";
import { Form, Input } from "./forms";
import { Button } from "./ui/button";
export default function Editor({
  p,
  categories,
}: {
  p?: Product;
  categories: Category[];
}) {
  const [fields, set] = useState<Spec[]>(
    ((p?.fields || []) as Spec[]).filter((s) => !s.archived),
  );
  const [category, choose] = useState(p?.category || categories[0].name);
  const [mode, price] = useState<Mode>(p?.mode || Mode.CALL_FOR_QUOTE);
  const only = categories.find((c) => c.name === category)?.quoteOnly;
  const edit = (id: string, change: Partial<Spec>) =>
    set(fields.map((f) => (f.id === id ? { ...f, ...change } : f)));
  return (
    <Form action="product" id={p?.id} label="Save product">
      <input
        type="hidden"
        name="version"
        value={p?.updatedAt.toISOString() || ""}
      />
      <Input name="name" title="Product name" defaultValue={p?.name} />
      <label>
        Description
        <textarea name="description" defaultValue={p?.description} />
      </label>
      <div className="grid2">
        <label>
          Category
          <select
            name="category"
            value={category}
            onChange={(e) => choose(e.target.value)}
          >
            {categories.map((c) => (
              <option key={c.name}>{c.name}</option>
            ))}
          </select>
        </label>
        <label>
          Pricing
          <select
            name="mode"
            required
            value={only ? Mode.CALL_FOR_QUOTE : mode}
            onChange={(e) => price(e.target.value as Mode)}
          >
            <option value={Mode.CALL_FOR_QUOTE}>Get quote</option>
            {!only && <option value={Mode.FIXED_PRICE}>Fixed price</option>}
          </select>
        </label>
      </div>
      {!only && mode === Mode.FIXED_PRICE && (
        <Input
          type="number"
          name="price"
          min={1}
          title="Price (₹)"
          defaultValue={p?.price || ""}
        />
      )}
      <label>
        Image URLs · one per line
        <textarea name="images" defaultValue={p?.images.join("\n")} />
      </label>
      <Input
        name="photos"
        required={false}
        title="Upload photos to R2 (up to 10 MB total)"
        type="file"
        multiple
        accept="image/webp,image/png,image/jpeg"
      />
      <h3>Custom fields</h3>
      <input type="hidden" name="fields" value={JSON.stringify(fields)} />
      {fields.map((s, i) => (
        <fieldset className="card stack" key={s.id}>
          <legend>Field {i + 1}</legend>
          <div className="grid2">
            <label>
              Name
              <input
                required
                value={s.name}
                onChange={(e) => edit(s.id, { name: e.target.value })}
              />
            </label>
            <label>
              Type
              <select
                value={s.type}
                onChange={(e) =>
                  edit(s.id, { type: e.target.value as Field, value: "" })
                }
              >
                {Object.values(Field).map((t) => (
                  <option key={t} value={t}>
                    {label(t)}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Unit
              <input
                value={s.unit}
                onChange={(e) => edit(s.id, { unit: e.target.value })}
              />
            </label>
            {s.type === Field.DROPDOWN && (
              <label>
                Choices, comma separated
                <input
                  required
                  value={s.options}
                  onChange={(e) => edit(s.id, { options: e.target.value })}
                />
              </label>
            )}
            <label>
              Value
              {s.type === Field.YES_NO || s.type === Field.DROPDOWN ? (
                <select
                  value={s.value}
                  onChange={(e) => edit(s.id, { value: e.target.value })}
                >
                  <option value="">Add value</option>
                  {(s.type === Field.YES_NO
                    ? ["Yes", "No"]
                    : s.options.split(",")
                  ).map((v, j) => (
                    <option key={j}>{v.trim()}</option>
                  ))}
                </select>
              ) : (
                <input
                  placeholder="Add value"
                  type={s.type === Field.NUMBER ? "number" : "text"}
                  step="any"
                  value={s.value}
                  onChange={(e) => edit(s.id, { value: e.target.value })}
                />
              )}
            </label>
          </div>
          <label>
            <input
              type="checkbox"
              checked={s.visible}
              onChange={(e) => edit(s.id, { visible: e.target.checked })}
            />{" "}
            Show on public page
          </label>
          <button
            className="error"
            type="button"
            onClick={() => {
              if (
                confirm(
                  "Remove this field and its value from the listing? Stored values will be archived.",
                )
              )
                set(fields.filter((f) => f.id !== s.id));
            }}
          >
            Remove field
          </button>
        </fieldset>
      ))}
      <Button
        type="button"
        variant="outline"
        onClick={() =>
          set([
            ...fields,
            {
              name: "",
              id: crypto.randomUUID(),
              type: Field.TEXT,
              options: "",
              unit: "",
              visible: true,
              value: "",
            },
          ])
        }
      >
        Add field
      </Button>
    </Form>
  );
}
