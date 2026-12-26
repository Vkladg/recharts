import { memo, useLayoutEffect, useRef, useState } from 'react';
import { useAppDispatch, useAppSelector, useAppStateReader } from './hooks';
import {
  addCartesianGraphicalItem,
  addPolarGraphicalItem,
  CartesianGraphicalItemSettings,
  PolarGraphicalItemSettings,
  removeCartesianGraphicalItem,
  removePolarGraphicalItem,
  replaceCartesianGraphicalItem,
  replacePolarGraphicalItem,
  restoreGraphicalItemsOrder,
} from './graphicalItemsSlice';

const SetCartesianGraphicalItemImpl = <T extends CartesianGraphicalItemSettings>(props: T): null => {
  const dispatch = useAppDispatch();
  const prevPropsRef = useRef<T | null>(null);
  const orderVersion = useAppSelector(state => state.graphicalItems.orderVersion);
  const readState = useAppStateReader();
  // Items that mount together are in the right order already, so only what was there at the first render counts.
  const [mountedLate] = useState(() =>
    Boolean(readState()?.graphicalItems.cartesianItems.some(item => item.isPanorama === props.isPanorama)),
  );

  useLayoutEffect(() => {
    if (prevPropsRef.current === null) {
      dispatch(addCartesianGraphicalItem(props));
      if (mountedLate) {
        dispatch(restoreGraphicalItemsOrder());
      }
    } else if (prevPropsRef.current !== props) {
      dispatch(replaceCartesianGraphicalItem({ prev: prevPropsRef.current, next: props }));
    }
    prevPropsRef.current = props;
  }, [dispatch, props, mountedLate]);

  useLayoutEffect(() => {
    if (prevPropsRef.current && orderVersion) {
      dispatch(removeCartesianGraphicalItem(prevPropsRef.current));
      dispatch(addCartesianGraphicalItem(prevPropsRef.current));
    }
  }, [dispatch, orderVersion]);

  useLayoutEffect(() => {
    return () => {
      if (prevPropsRef.current) {
        dispatch(removeCartesianGraphicalItem(prevPropsRef.current));
        /*
         * Here we have to reset the ref to null because in StrictMode, the effect will run twice,
         * but it will keep the same ref value from the first render.
         *
         * In browser, React will clear the ref after the first effect cleanup,
         * so that wouldn't be an issue.
         *
         * In StrictMode, however, the ref is kept,
         * and in the hook above the code checks for `prevPropsRef.current === null`
         * which would be false so it would not dispatch the `addCartesianGraphicalItem` action again.
         *
         * https://github.com/recharts/recharts/issues/6022
         */
        prevPropsRef.current = null;
      }
    };
  }, [dispatch]);

  return null;
};

export const SetCartesianGraphicalItem = memo(SetCartesianGraphicalItemImpl);

const SetPolarGraphicalItemImpl = (props: PolarGraphicalItemSettings): null => {
  const dispatch = useAppDispatch();
  const prevPropsRef = useRef<PolarGraphicalItemSettings | null>(null);
  const orderVersion = useAppSelector(state => state.graphicalItems.orderVersion);
  const readState = useAppStateReader();
  // Items that mount together are in the right order already, so only what was there at the first render counts.
  const [mountedLate] = useState(() => Boolean(readState()?.graphicalItems.polarItems.length));

  useLayoutEffect(() => {
    if (prevPropsRef.current === null) {
      dispatch(addPolarGraphicalItem(props));
      if (mountedLate) {
        dispatch(restoreGraphicalItemsOrder());
      }
    } else if (prevPropsRef.current !== props) {
      dispatch(replacePolarGraphicalItem({ prev: prevPropsRef.current, next: props }));
    }
    prevPropsRef.current = props;
  }, [dispatch, props, mountedLate]);

  useLayoutEffect(() => {
    if (prevPropsRef.current && orderVersion) {
      dispatch(removePolarGraphicalItem(prevPropsRef.current));
      dispatch(addPolarGraphicalItem(prevPropsRef.current));
    }
  }, [dispatch, orderVersion]);

  useLayoutEffect(() => {
    return () => {
      if (prevPropsRef.current) {
        dispatch(removePolarGraphicalItem(prevPropsRef.current));
        prevPropsRef.current = null;
      }
    };
  }, [dispatch]);

  return null;
};

export const SetPolarGraphicalItem = memo(SetPolarGraphicalItemImpl);
