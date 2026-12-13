"""Измеряет TTFT и токены/с на реальной модели, если она доступна."""

import time

try:
    from transformers import AutoModelForCausalLM, AutoTokenizer
except ImportError:
    print("Установите transformers: python3 -m pip install transformers")
    raise SystemExit(1)


def main():
    name = "gpt2"  # маленькая модель, скачивается при первом запуске
    tokenizer = AutoTokenizer.from_pretrained(name)
    model = AutoModelForCausalLM.from_pretrained(name)
    prompt = "Повторная доставка"
    inputs = tokenizer(prompt, return_tensors="pt")
    started = time.perf_counter()
    output = model.generate(**inputs, max_new_tokens=32)
    elapsed = time.perf_counter() - started
    generated = output.shape[1] - inputs["input_ids"].shape[1]
    print(f"TTFT: {elapsed:.3f} s")
    print(f"Tokens/s: {generated / elapsed:.2f}")


if __name__ == "__main__":
    main()

