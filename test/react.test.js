import assert from 'node:assert/strict';
import { test } from 'node:test';
import React from 'react';
import TestRenderer, { act } from 'react-test-renderer';
import { create } from '../lib/store.js';
import { useDialog, useForm, useOnlineStatus, useStore } from '../lib/react.js';

test('useStore renders the current value and updates on keyed changes', () => {
  const state = create({ count: 0, label: 'ready' });
  const values = [];

  function Counter() {
    const count = useStore(state, 'count');
    values.push(count);
    return React.createElement('span', null, count);
  }

  let renderer;
  act(() => {
    renderer = TestRenderer.create(React.createElement(Counter));
  });
  assert.equal(renderer.toJSON().children[0], '0');

  act(() => {
    state.set('count', 1);
  });
  assert.equal(renderer.toJSON().children[0], '1');
  assert.deepEqual(values, [0, 1]);

  act(() => renderer.unmount());
  state.set('count', 2);
  assert.deepEqual(values, [0, 1]);
});

test('useOnlineStatus has a safe server-side initial value', () => {
  function Connectivity() {
    return React.createElement('span', null, useOnlineStatus() ? 'online' : 'offline');
  }

  let renderer;
  act(() => {
    renderer = TestRenderer.create(React.createElement(Connectivity));
  });
  assert.equal(renderer.toJSON().children[0], 'online');
  act(() => renderer.unmount());
});

test('useDialog exposes accessible dialog semantics and closes on Escape', () => {
  function DialogExample() {
    const dialog = useDialog({ label: 'Delete project' });
    return React.createElement(
      React.Fragment,
      null,
      React.createElement('button', dialog.triggerProps, 'Delete'),
      dialog.open
        ? React.createElement('section', dialog.dialogProps, 'Confirm deletion')
        : null,
    );
  }

  let renderer;
  act(() => {
    renderer = TestRenderer.create(React.createElement(DialogExample));
  });
  const trigger = renderer.root.findByType('button');
  assert.equal(trigger.props['aria-haspopup'], 'dialog');

  act(() => trigger.props.onClick());
  const dialog = renderer.root.findByType('section');
  assert.equal(dialog.props.role, 'dialog');
  assert.equal(dialog.props['aria-modal'], true);
  assert.equal(dialog.props['aria-label'], 'Delete project');

  let prevented = false;
  act(() => dialog.props.onKeyDown({
    key: 'Escape',
    preventDefault() { prevented = true; },
  }));
  assert.equal(prevented, true);
  assert.equal(renderer.root.findAllByType('section').length, 0);
  act(() => renderer.unmount());
});

test('useForm tracks touched and dirty state and supports async validation', async () => {
  let formState;
  let submittedValues;
  function SignupForm() {
    formState = useForm({
      initialValues: { email: '' },
      validate: async values => (
        values.email.includes('@') ? {} : { email: 'Enter a valid email.' }
      ),
      onSubmit: async values => {
        submittedValues = values;
      },
    });

    return React.createElement(
      'form',
      { onSubmit: formState.handleSubmit },
      React.createElement('input', {
        value: formState.values.email,
        onChange: formState.handleChange('email'),
        'aria-invalid': Boolean(formState.errors.email),
      }),
      formState.touched.email && formState.errors.email
        ? React.createElement('p', { role: 'alert' }, formState.errors.email)
        : null,
    );
  }

  let renderer;
  await act(async () => {
    renderer = TestRenderer.create(React.createElement(SignupForm));
  });
  await act(async () => {
    await renderer.root.findByType('form').props.onSubmit({ preventDefault() {} });
  });
  assert.equal(formState.touched.email, true);
  assert.equal(renderer.root.findByProps({ role: 'alert' }).children[0], 'Enter a valid email.');

  act(() => {
    renderer.root.findByType('input').props.onChange({
      target: { type: 'text', value: 'ada@example.com' },
    });
  });
  assert.equal(formState.dirty, true);

  await act(async () => {
    await renderer.root.findByType('form').props.onSubmit({ preventDefault() {} });
  });
  assert.deepEqual(submittedValues, { email: 'ada@example.com' });
  assert.equal(formState.isSubmitting, false);
  act(() => renderer.unmount());
});

test('useForm exposes async submission failures for accessible feedback', async () => {
  let formState;
  function FailingForm() {
    formState = useForm({
      initialValues: { name: 'Ada' },
      onSubmit: async () => {
        throw new Error('Network unavailable');
      },
    });

    return React.createElement(
      'form',
      { onSubmit: formState.handleSubmit },
      formState.submitError
        ? React.createElement('p', { role: 'alert' }, 'Could not save changes.')
        : null,
    );
  }

  let renderer;
  await act(async () => {
    renderer = TestRenderer.create(React.createElement(FailingForm));
  });
  await act(async () => {
    await renderer.root.findByType('form').props.onSubmit({ preventDefault() {} });
  });
  assert.equal(formState.submitError.message, 'Network unavailable');
  assert.equal(formState.isSubmitting, false);
  assert.equal(renderer.root.findByProps({ role: 'alert' }).children[0], 'Could not save changes.');
  act(() => renderer.unmount());
});
