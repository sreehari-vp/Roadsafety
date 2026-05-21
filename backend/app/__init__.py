# ROADWATCH 2.0 app package
import typing
import inspect

# 1. Apply typing._eval_type patch
original_eval_type = getattr(typing, '_eval_type', None)
if original_eval_type:
    sig = inspect.signature(original_eval_type)
    params = list(sig.parameters.values())
    if len(params) > 3 and params[3].default is inspect.Parameter.empty:
        def patched_eval_type(t, globalns=None, localns=None, type_params=None, *args, **kwargs):
            return original_eval_type(t, globalns, localns, type_params, *args, **kwargs)
        typing._eval_type = patched_eval_type

# 2. Patch ForwardRef._evaluate for Python 3.15 keyword-only recursive_guard
original_forwardref_evaluate = getattr(typing.ForwardRef, '_evaluate', None)
if original_forwardref_evaluate:
    sig = inspect.signature(original_forwardref_evaluate)
    if 'recursive_guard' in sig.parameters and sig.parameters['recursive_guard'].kind == inspect.Parameter.KEYWORD_ONLY:
        def patched_forwardref_evaluate(self, globalns, localns, type_params=None, *, recursive_guard=None, **kwargs):
            if recursive_guard is None:
                recursive_guard = frozenset()
            return original_forwardref_evaluate(self, globalns, localns, type_params, recursive_guard=recursive_guard)
        typing.ForwardRef._evaluate = patched_forwardref_evaluate

# 3. Patch Pydantic typing
try:
    import pydantic.typing
    pydantic.typing._eval_type = typing._eval_type
except ImportError:
    pass

# 4. Patch ModelMetaclass.__new__ to bridge PEP 649 deferred annotations on Python 3.15
try:
    from pydantic.main import ModelMetaclass
    original_new = ModelMetaclass.__new__

    def custom_new(mcs, name, bases, namespace, **kwargs):
        if '__annotations__' not in namespace and '__annotate_func__' in namespace:
            try:
                namespace['__annotations__'] = namespace['__annotate_func__'](1) # format 1 = evaluated annotations
            except Exception:
                pass
        return original_new(mcs, name, bases, namespace, **kwargs)

    ModelMetaclass.__new__ = custom_new
except ImportError:
    pass
