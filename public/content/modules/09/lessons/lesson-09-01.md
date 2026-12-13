## Задача

Собрать блок transformer: attention + FFN, чтобы градиенты не затухали.

## Определения

**Residual.** `x + Sublayer(x)` — короткий путь для градиента.

**LayerNorm.** Нормализация признаков: `(x − μ)/σ · γ + β`.

**FFN.** `Linear → ReLU/GELU → Linear`.

## Формулы

Блок: `x = x + Attention(LN(x))`, затем `x = x + FFN(LN(x))`.

## Пример с числами

При `d=64` FFN обычно расширяет до `4·64=256` и возвращает к 64.

## Код с ожидаемым результатом

```python
import torch.nn as nn
block = nn.Sequential(nn.LayerNorm(64), nn.Linear(64, 256), nn.GELU(), nn.Linear(256, 64))
```

## Типичная ошибка

Забыть residual — глубокий transformer не обучится.

## Упражнение

Ответьте на вопрос ниже.

## Вопросы

Ответьте на два вопроса ниже.

