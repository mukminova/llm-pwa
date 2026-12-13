## Разбор

BCEWithLogitsLoss устойчив, Adam быстро переобучает 16 примеров. Checkpoint —
`state_dict`; после загрузки и `eval()` logits совпадают с точностью float32.

