# Bloc Signals Generator

> 🇬🇧 [Read in English](README.md)

Extensión para VSCode que genera automáticamente los archivos base (Bloc, Event, State) para el paquete [`bloc_signals_flutter`](https://pub.dev/packages/bloc_signals_flutter) y ofrece Code Actions para envolver código con los widgets reactivos del paquete.

## Características

- **Generación de archivos** con un solo comando:
  - `<snake>_bloc.dart` — la clase `BlocSignal<Event, State>` con `initialState:` y `super(...)` listos.
  - `<snake>_event.dart` — `sealed class` para los eventos.
  - `<snake>_state.dart` — `sealed class` con un estado inicial (`<Name>Initial`) por defecto.
- **Snippets nativos para Dart** que aparecen al escribir el prefijo o desde el menú de snippets:
  - `bsbuilder` → `BlocSignalBuilder`
  - `bslistener` → `BlocSignalListener`
  - `bsconsumer` → `BlocSignalConsumer`
  - `bsselector` → `BlocSignalSelector`
  - `bsprovider` → `BlocSignalProvider`
  - `bsmultiprovider` → `MultiBlocSignalProvider`
  - `bsread` / `bswatch` / `bsselect` → extensiones de `BuildContext`
- **Code Actions con `Cmd+.` / `Ctrl+.`** (en instalaciones sin extensiones que remapeen el atajo) para envolver código seleccionado con los widgets reactivos.
- **Detección automática del widget** cuando no hay texto seleccionado: coloca el cursor en cualquier parte de un widget (incluso entre letras de `Padding`) y el wrap se expandirá para cubrir todo el widget.
- **Añade `return` y `;`** automáticamente cuando faltan en el código seleccionado.
- Convierte automáticamente el nombre en PascalCase al nombre en `snake_case` para archivos y carpetas.
- Estructura final dentro de la carpeta destino:

  ```
  <carpeta-elegida>/bloc/
  ├── <snake>_bloc.dart
  ├── <snake>_event.dart
  └── <snake>_state.dart
  ```

## Requisitos

- VSCode 1.85 o superior.
- Un proyecto Flutter con la dependencia `bloc_signals` (y opcionalmente `bloc_signals_flutter`) declarada en `pubspec.yaml`:

  ```yaml
  dependencies:
    flutter:
      sdk: flutter
    bloc_signals: ^1.0.0
    bloc_signals_flutter: ^1.0.0
  ```

## Uso

### Generar un nuevo Bloc

1. Abre una carpeta con tu proyecto Flutter en VSCode.
2. Click derecho sobre cualquier carpeta del explorador → **Bloc Signals: Generate Bloc (Event/State/Bloc)**.  
   También puedes invocarlo desde la paleta de comandos (`Cmd/Ctrl + Shift + P`).
3. Escribe el nombre del Bloc en **PascalCase** (por ejemplo `Counter`, `UserProfile`).
4. La extensión creará los tres archivos `.dart` listos para que añadas tus eventos y transiciones.

### Envolver código con widgets (`Cmd+.` / `Ctrl+.`)

Tienes dos formas de insertar los widgets de `bloc_signals_flutter`:

**Opción A — Snippets** (recomendado, funciona siempre):

1. Abre cualquier archivo `.dart`.
2. Escribe el prefijo del snippet (`bsbuilder`, `bslistener`, `bsconsumer`, `bsselector`, etc.).
3. Aparece un menú flotante con las opciones. Selecciona una con `Tab` o `Enter`.
4. Tabula entre los placeholders `<B>` y `<S>` (y `<R>` para Selector) para rellenarlos.
5. Si tenías texto seleccionado, queda dentro del callback (`$TM_SELECTED_TEXT`).

También puedes abrir el menú de snippets manualmente con `Cmd+Shift+P` → **"Snippets: Insert Snippet"**, o desde `Cmd+.` si tu instalación lo tiene configurado así.

**Opción B — Code Actions** (visible solo si `Cmd+.` no está remapeado):

1. **Sin selección**: coloca el cursor en cualquier parte dentro de un widget — el wrap se expandirá automáticamente para cubrir todo el widget.
2. **Con selección**: selecciona el fragmento que quieras envolver.
3. Pulsa `Cmd+.` (macOS) o `Ctrl+.` (Windows/Linux).
4. Elige una de las cuatro opciones "Wrap with...".

> **Nota**: extensiones como *Awesome Flutter Snippets* remapean `Cmd+.` para abrir su propio menú de snippets. En ese caso, usa la opción A.

### Comportamiento del wrap

La Code Action automáticamente:

- **Detecta el widget contenedor** si no hay texto seleccionado (funciona incluso con el cursor entre letras de `Padding`).
- **Añade `return`** antes del código envuelto si falta.
- **Añade `;`** después del código envuelto si falta.
- **Posiciona el cursor** en el tabstop `${1:B}` para que puedas escribir el tipo del bloc inmediatamente.

## Ejemplo de generación

Entrada: `UserProfile`.

Archivos generados:

```dart
// bloc/user_profile_bloc.dart
import 'package:bloc_signals/bloc_signals.dart';
import 'user_profile_event.dart';
import 'user_profile_state.dart';

class UserProfileBloc extends BlocSignal<UserProfileEvent, UserProfileState> {
  UserProfileBloc() : super(initialState: UserProfileInitial()) {
    // on<UserProfileEvent>((event, emit) {
    //   // TODO: handle event
    // });
  }
}
```

## Ejemplo de Code Action

Tienes:

```dart
Widget build(BuildContext context) {
  return Padding(
    padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 6),
    child: Card(
      child: InkWell(
        onTap: onTap,
        child: Padding(
          padding: const EdgeInsets.all(16),
          child: Column(
            // ...
          ),
        ),
      ),
    ),
  );
}
```

Coloca el cursor en cualquier parte dentro de `Padding(...)` (por ejemplo, entre `Padd` e `ing`) y pulsa `Cmd+.` → elige **Wrap with BlocSignalBuilder**. Resultado:

```dart
Widget build(BuildContext context) {
  return BlocSignalBuilder<UserProfileBloc, UserProfileState>(
    builder: (context, state) {
      return Padding(
        padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 6),
        child: Card(
          child: InkWell(
            onTap: onTap,
            child: Padding(
              padding: const EdgeInsets.all(16),
              child: Column(
                // ...
              ),
            ),
          ),
        ),
      );
    },
  );
}
```

El cursor queda sobre `<UserProfileBloc>`, listo para que lo sustituyas por el tipo real (usa Tab para saltar entre `<B>` y `<S>`).

## Widgets soportados por Code Actions

| Code Action | Genéricos | Dónde va el código envuelto |
|---|---|---|
| `Wrap with BlocSignalBuilder` | `<B, S>` | dentro de `builder:` |
| `Wrap with BlocSignalListener` | `<B, S>` | dentro de `child:` (widget UI, sin `return`) |
| `Wrap with BlocSignalConsumer` | `<B, S>` | dentro de `builder:` |
| `Wrap with BlocSignalSelector` | `<B, S, R>` | dentro de `builder:` |

## Desarrollo

```bash
npm install
npm run compile   # compila una vez
npm run watch     # recompila al guardar
```

Pulsa `F5` en VSCode para lanzar el Extension Development Host y probar la extensión.

## Empaquetado

```bash
npx vsce package
```

## Licencia

MIT.
